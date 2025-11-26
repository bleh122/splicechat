/**
 * State management for chat interface and variant analysis history.
 * Manages conversation context, message storage, and data serialization.
 */

import type { NeuralNetworkResults, RequestContents } from '../../../backend/src/server';
import type { CallOptions } from '../../../backend/apis/common';
import type { Message } from '../types/chat';
import type { PangolinResult } from '../../../backend/apis/pangolin';
import type { SpliceAIResult } from '../../../backend/apis/spliceai';
import type { MMSpliceResult } from '../../../backend/apis/mmsplice';

/**
 * Generates a unique identifier for messages.
 *
 * @returns {string} Random alphanumeric string (base-36 encoded)
 */
const uid = function (): string {
  return Math.random().toString(36).slice(2);
};

/**
 * Manages chat sessions and conversation context.
 *
 * Currently supports a single chat context, with architecture designed
 * for future multi-chat support where users can have multiple conversations
 * in a single session.
 */
class StateManager {
  // Abstraction layer for future multi-chat functionality
  private currChatContext: ChatContext;

  constructor() {
    this.currChatContext = new ChatContext();
  }

  /**
   * Gets the current active chat context.
   *
   * @returns {ChatContext} The active chat context
   */
  getChatContext(): ChatContext {
    return this.currChatContext;
  }
}

/**
 * Stores and manages chat message history with variant analysis results.
 *
 * Handles message storage, response processing, serialization/deserialization,
 * and conversion to UI-ready message format.
 */
class ChatContext {
  messages: MessageResponseTuple[];

  constructor() {
    this.messages = [];
  }

  /**
   * Adds a new user message to the chat history.
   *
   * @param {string} message - User input text
   * @param {CallOptions | undefined} variantTestingInput - Parsed variant parameters if applicable
   * @param {boolean} mmSpliceEnabled - Whether MMSplice predictions are enabled
   */
  processNewMessage(message: string, variantTestingInput: undefined | CallOptions, mmSpliceEnabled: boolean): void {
    this.messages.push(new MessageResponseTuple(message, variantTestingInput, mmSpliceEnabled));
    // We remove older messages if we have too many messages present
    if (this.messages.length >= 12) {
      this.messages = this.messages.slice(-10);
    }
  }

  /**
   * Updates the most recent message with the server response.
   *
   * @param {QueryResponse} response - Server response containing predictions and AI analysis
   */
  processNewReponse(response: QueryResponse): void {
    this.messages.at(-1)?.setResponse(response);
  }

  /**
   * Serializes chat history to JSON format for API requests.
   *
   * @returns {RequestContents[]} Array of message objects ready for backend
   */
  serialiseChatToJSON(): RequestContents[] {
    const retval: RequestContents[] =
      this.messages.map((curr: MessageResponseTuple) => curr.serialiseToJSON());

    return retval;
  }

  /**
   * Recreates chat history from stored JSON data.
   *
   * @param {RequestContents[]} inputJSON - Serialized chat history from localStorage
   * @param {boolean} mmSpliceEnabled - Whether MMSplice predictions are enabled
   */
  createChatFromJSON(inputJSON: RequestContents[], mmSpliceEnabled: boolean): void {
    inputJSON.forEach((currJSONObj) => {
      // TypeScript only supports single constructors, so using default values
      const newMessage = new MessageResponseTuple('default', undefined, mmSpliceEnabled);
      newMessage.createFromJSON(currJSONObj, mmSpliceEnabled);
      this.messages.push(newMessage);
    });
  }

  /**
   * Converts chat history to UI message objects for rendering.
   *
   * Splits each message-response pair into separate user and assistant messages.
   * Extracts details section from response for expandable UI elements.
   *
   * @returns {Message[]} Array of messages ready for UI display
   */
  createDisplayMessageObjects(): Message[] {
    const retval: Message[] = [];

    this.messages.forEach((curr: MessageResponseTuple) => {
      retval.push({
        id: uid(),
        role: 'user',
        content: curr.message,
        createdAt: Date.now(),
        status: 'sent'
      });

      let responseContent = curr.response;
      let responseDetails = JSON.stringify(curr.prev_results?.pangolin) + '\n\n' + JSON.stringify(curr.prev_results?.splice_ai);
      const responseSplit = curr.response.split('**Details:**', 2);

      // Split response into main content and details section if present
      if (responseSplit[0] !== undefined && responseSplit[1] !== undefined) {
        responseContent = responseSplit[0];
        responseDetails = '**Details:**' + responseSplit[1];
      }

      retval.push({
        id: uid(),
        role: 'assistant',
        content: responseContent,

        createdAt: Date.now(),
        status: 'sent',
        detailsHtml: responseDetails
      });
    });

    return retval;
  }

  /**
   * Removes most recent message from the chat context typically in the case of
   * a server error occuring.
   *
   * Simply removes it from the MessageResponseTuple and regenerates display
   * message objects.
   *
   * @returns {Message[]} Array of messages ready for UI display
   */
  removeMostRecentMessage(): Message[] {
    this.messages = this.messages.slice(0, -1);
    return this.createDisplayMessageObjects();
  }
}

/**
 * Pairs a user message with variant query data and AI response.
 *
 * Represents a complete message-response cycle, storing the user's input,
 * variant parameters, prediction results, and AI-generated response.
 * Implements RequestContents interface for server communication.
 */
class MessageResponseTuple implements RequestContents {
  message: string;
  variant: undefined | CallOptions;
  response: string;
  prev_results: undefined | NeuralNetworkResults;
  use_mmsplice: boolean;

  /**
   * Creates a new message-response tuple.
   *
   * @param {string} givenMessage - User input text
   * @param {CallOptions | undefined} variantTestingInput - Parsed variant parameters
   * @param {boolean} mmSpliceEnabled - Whether MMSplice predictions are enabled
   */
  constructor(givenMessage: string, variantTestingInput: undefined | CallOptions, mmSpliceEnabled: boolean) {
    this.message = givenMessage;
    this.response = '';
    this.variant = variantTestingInput;
    this.prev_results = undefined;
    this.use_mmsplice = mmSpliceEnabled;
  }

  /**
   * Updates this message tuple with the server response.
   *
   * @param {QueryResponse} receivedResponse - Server response with predictions and AI text
   */
  setResponse(receivedResponse: QueryResponse): void {
    this.response = receivedResponse.llm.text;
    this.prev_results = {
      splice_ai: receivedResponse.spliceai_result,
      pangolin: receivedResponse.pangolin_result,
      mmsplice: receivedResponse.mmsplice_result
    };
  }

  /**
   * Serializes this message tuple to JSON format.
   *
   * @returns {RequestContents} JSON representation for API requests
   */
  serialiseToJSON(): RequestContents {
    return {
      message: this.message,
      variant: this.variant,
      response: this.response,
      prev_results: this.prev_results,
      use_mmsplice: this.use_mmsplice
    };
  }

  /**
   * Populates this message tuple from stored JSON data.
   *
   * @param {RequestContents} inputJSON - Serialized message data from localStorage
   * @param {boolean} mmSpliceEnabled - Whether MMSplice predictions are enabled
   */
  createFromJSON(inputJSON: RequestContents, mmSpliceEnabled: boolean): void {
    this.message = inputJSON.message;
    this.variant = inputJSON.variant;
    this.response = inputJSON.response ?? '';
    this.prev_results = inputJSON.prev_results;
    this.use_mmsplice = mmSpliceEnabled;
  }
}

/**
 * Wrapper for server query response.
 *
 * @property {QueryResponse} response - The query response data
 */
interface WrappedQueryResponse {
  response: QueryResponse;
}

/**
 * Server response containing variant predictions and AI analysis.
 *
 * @property {PangolinResult} pangolin_result - Pangolin prediction results
 * @property {SpliceAIResult} spliceai_result - SpliceAI prediction results
 * @property {MMSpliceResult[]} mmsplice_result - MMSplice prediction results per exon
 * @property {TextWrapperObject} llm - AI-generated analysis text
 */
interface QueryResponse {
  pangolin_result: PangolinResult;
  spliceai_result: SpliceAIResult;
  mmsplice_result: MMSpliceResult[];
  llm: TextWrapperObject;
}

/**
 * Wrapper for text content.
 *
 * @property {string} text - The text content
 */
interface TextWrapperObject {
  text: string;
}

export {
  StateManager,
  ChatContext,
  MessageResponseTuple
};
export type { WrappedQueryResponse };
