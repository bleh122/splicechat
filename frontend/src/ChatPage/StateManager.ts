import type { CallOptions } from '../../../backend/apis/common';
import type { PangolinResult } from '../../../backend/apis/pangolin';
import type { SpliceAIResult } from '../../../backend/apis/spliceai';
import type { NeuralNetworkResults, RequestContents } from '../../../backend/src/server';

class StateManager {
  // leaving it with this pointless abstraction for the future case
  // where we let a user have multiple different chats in a single session
  private chatContext: ChatContext;

  constructor() {
    console.log('rerender triggered')
    this.chatContext = new ChatContext();
  }

  getChatContext(): ChatContext {
    return this.chatContext;
  }
}

class ChatContext {
  messages: MessageResponseTuple[];

  constructor() {
    this.messages = [];
  }

  processNewMessage(message: string, variantTestingInput: undefined | CallOptions): void {
    this.messages.push(new MessageResponseTuple(message, variantTestingInput))
  }

  processNewReponse(response: QueryResponse): void {
    this.messages.at(-1)?.setResponse(response);
  }

  serialiseChatToJSON(): RequestContents[] {
    let retval: RequestContents[] =
      this.messages.map((curr: MessageResponseTuple) => curr.serialiseToJSON());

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
