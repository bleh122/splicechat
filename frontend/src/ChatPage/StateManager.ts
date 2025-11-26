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
 * @returns {string} Random alphanumeric ID
 */
function uid() {
  return Math.random().toString(36).slice(2);
}

/**
 * Manages chat sessions and conversation context.
 * Currently supports single chat, designed for future multi-chat support.
 */
class StateManager {
  // leaving it with this pointless abstraction for the future case
  // where we let a user have multiple different chats in a single session
  private currChatContext: ChatContext;

  constructor() {
    this.currChatContext = new ChatContext();
  }

  getChatContext(): ChatContext {
    return this.currChatContext;
  }
}

/**
 * Stores and manages chat message history with variant analysis results.
 * Handles serialization/deserialization and conversion to UI message format.
 */
class ChatContext {
  messages: MessageResponseTuple[];

  constructor() {
    this.messages = [];
  }

  processNewMessage(message: string, variantTestingInput: undefined | CallOptions, mmSpliceEnabled: boolean): void {
    this.messages.push(new MessageResponseTuple(message, variantTestingInput, mmSpliceEnabled));
    // We remove older messages if we have too many messages present
    if (this.messages.length >= 12) {
      this.messages = this.messages.slice(-10);
    }
  }

  processNewReponse(response: QueryResponse): void {
    this.messages.at(-1)?.setResponse(response);
  }

  serialiseChatToJSON(): RequestContents[] {
    const retval: RequestContents[] =
      this.messages.map((curr: MessageResponseTuple) => curr.serialiseToJSON());

    return retval;
  }

  createChatFromJSON(inputJSON: RequestContents[], mmSpliceEnabled: boolean): void {
    inputJSON.forEach((currJSONObj) => {
      // TS ONLY HAS SINGLE CONSTRUCTORS SO THE OTHER OPTION IS TO ADD OPTIONAL ARGS
      const newMessage = new MessageResponseTuple('default', undefined, mmSpliceEnabled);
      newMessage.createFromJSON(currJSONObj, mmSpliceEnabled);
      this.messages.push(newMessage);
    });
  }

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

      if (responseSplit[0] !== undefined && responseSplit[1] !== undefined) {
        // have to check in this way for tslint to be happy, instead of responseSplit.length == 2...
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
}

/**
 * Pairs a user message with variant query data and AI response.
 * Implements RequestContents for server communication.
 */
class MessageResponseTuple implements RequestContents {
  message: string;
  variant: undefined | CallOptions;
  response: string;
  prev_results: undefined | NeuralNetworkResults;
  use_mmsplice: boolean;

  constructor(givenMessage: string, variantTestingInput: undefined | CallOptions, mmSpliceEnabled: boolean) {
    this.message = givenMessage;
    this.response = '';
    this.variant = variantTestingInput;
    this.prev_results = undefined;
    this.use_mmsplice = mmSpliceEnabled;
  }

  setResponse(receivedResponse: QueryResponse): void {
    this.response = receivedResponse.llm.text;
    this.prev_results = { splice_ai: receivedResponse.spliceai_result, pangolin: receivedResponse.pangolin_result, mmsplice: receivedResponse.mmsplice_result };
  }

  serialiseToJSON(): RequestContents {
    return {
      message: this.message,
      variant: this.variant,
      response: this.response,
      prev_results: this.prev_results,
      use_mmsplice: this.use_mmsplice
    };
  }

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
