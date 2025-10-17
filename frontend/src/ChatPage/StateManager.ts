import type { NeuralNetworkResults, RequestContents } from '../../../backend/src/server';
import type { CallOptions } from '../../../backend/apis/common';
import type { Message } from '../types/chat';
import type { PangolinResult } from '../../../backend/apis/pangolin';
import type { SpliceAIResult } from '../../../backend/apis/spliceai';


function uid() {
  return Math.random().toString(36).slice(2);
}

class StateManager {
  // leaving it with this pointless abstraction for the future case
  // where we let a user have multiple different chats in a single session
  private chatContext: ChatContext;
  private chatContextHistory: ChatContext;

  constructor() {
    this.chatContext = new ChatContext();
    this.chatContextHistory = new ChatContext();
  }

  getChatContext(): ChatContext {
    return this.chatContext;
  }

  getChatHistory(): ChatContext {
    return this.chatContextHistory;
  }
}

class ChatContext {
  messages: MessageResponseTuple[];

  constructor() {
    this.messages = [];
  }

  processNewMessage(message: string, variantTestingInput: undefined | CallOptions): void {
    this.messages.push(new MessageResponseTuple(message, variantTestingInput));
  }

  processNewReponse(response: QueryResponse): void {
    this.messages.at(-1)?.setResponse(response);
  }

  serialiseChatToJSON(): RequestContents[] {
    const retval: RequestContents[] =
      this.messages.map((curr: MessageResponseTuple) => curr.serialiseToJSON());

    return retval;
  }

  createChatFromJSON(inputJSON: RequestContents[]): void {
    inputJSON.forEach((currJSONObj) => {
      // TS ONLY HAS SINGLE CONSTRUCTORS SO THE OTHER OPTION IS TO ADD OPTIONAL ARGS
      const newMessage = new MessageResponseTuple('default', undefined);
      newMessage.createFromJSON(currJSONObj);
      this.messages.push(newMessage);
    });
  }

  createDisplayMessageObjects(): Message[] {
    console.log(this.messages);
    const retval: Message[] = [];

    this.messages.forEach((curr: MessageResponseTuple) => {
      retval.push({
        id: uid(),
        role: 'user',
        content: curr.message,
        createdAt: Date.now(),
        status: 'sent'
      });

      retval.push({
        id: uid(),
        role: 'assistant',
        content: curr.response,
        createdAt: Date.now(),
        status: 'sent',
        detailsHtml: JSON.stringify(curr.prev_results?.pangolin) + '\n\n' + JSON.stringify(curr.prev_results?.splice_ai)
      });
    });

    return retval;
  }
}

class MessageResponseTuple implements RequestContents {
  message: string;
  variant: undefined | CallOptions;
  response: string;
  prev_results: undefined | NeuralNetworkResults;

  constructor(givenMessage: string, variantTestingInput: undefined | CallOptions) {
    this.message = givenMessage;
    this.response = '';
    this.variant = variantTestingInput;
    this.prev_results = undefined;
  }

  setResponse(receivedResponse: QueryResponse): void {
    this.response = receivedResponse.llm.text;
    this.prev_results = { splice_ai: receivedResponse.spliceai_result, pangolin: receivedResponse.pangolin_result };
  }

  serialiseToJSON(): RequestContents {
    return {
      message: this.message,
      variant: this.variant,
      response: this.response,
      prev_results: this.prev_results
    };
  }

  createFromJSON(inputJSON: RequestContents): void {
    this.message = inputJSON.message;
    this.variant = inputJSON.variant;
    this.response = inputJSON.response ?? '';
    this.prev_results = inputJSON.prev_results;
  }
}

interface WrappedQueryResponse {
  response: QueryResponse;
}

interface QueryResponse {
  pangolin_result: PangolinResult;
  spliceai_result: SpliceAIResult;
  llm: TextWrapperObject;
}

interface TextWrapperObject {
  text: string;
}

export {
  StateManager,
  ChatContext,
  MessageResponseTuple
};
export type { WrappedQueryResponse };
