/* eslint-disable sort-imports */
import React, { useRef, useState } from 'react';
import type { Message } from '../types/chat';
import { ChatInput } from '../components/ChatInput';
import { MessageList } from '../components/MessageList';
import './ChatPage.css';
import { StateManager, type WrappedQueryResponse } from './StateManager';
import {isValidVariant} from '../../../backend/src/queryValidator'
import type { CallOptions } from '../../../backend/apis/common';



// find some other solution for setting this variable (globally in the frontend) later,
// maybe as some environment variable that is substituted by vite when it builds the app
const serverIP = 'http://localhost:8080';


interface ChatPageProps {
  stateManager: StateManager
}

function uid() {
  return Math.random().toString(36).slice(2);
}

const ChatPage: React.FC<ChatPageProps> = ({stateManager: stateManager}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const busy = useRef(false);

  const send = async (text: string) => {
    text = text.trim();
    const userMsg: Message = {
      id: uid(),
      role: 'user',
      content: text,
      createdAt: Date.now(),
      status: 'sent'
    };
    setMessages((prev) => [...prev, userMsg]);
    busy.current = true;


    const chatContext = stateManager.getChatContext();

    // add logic for optional params of CallOptions later
    let variantTarget: undefined | CallOptions = undefined;

    if (isValidVariant(text)) {
      variantTarget = {
        hg: 38,
        variant: text
      }
    }


    chatContext.processNewMessage(text, variantTarget);
    const chatContextJSON = chatContext.serialiseChatToJSON();

    await fetch(`${serverIP}/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(chatContextJSON)
    })
      .then((res: Response) => {
        return res.json();
      })
      .then((data: WrappedQueryResponse) => {
        chatContext.processNewReponse(data.response);

        const assistant: Message = {
          id: uid(),
          role: 'assistant',
          content: data.response.llm.text,
          createdAt: Date.now(),
          status: 'sent',
          detailsHtml: JSON.stringify(data.response.pangolin_result) + JSON.stringify(data.response.spliceai_result)
        }

        setMessages((prev) => [...prev, assistant]);
      });

      console.log(chatContext.serialiseChatToJSON())

      busy.current = false;
  };

  return (
    <div className="chat-page">
      {/* LEFT PANEL */}
      <aside className="chat-nav">
        <h3>Navigation</h3>
        {/* add sidebar items later */}
      </aside>

      {/* RIGHT PANEL */}
      <main className="chat-main">
        <header className="chat-header">
          <div className="logo">🧬</div>
          <div className="title">SpliceChat</div>
        </header>

        <section className="chat-window">
          <MessageList messages={messages} />
        </section>

        <footer className="chat-input-row">
          <ChatInput onSend={send} disabled={busy.current} />
        </footer>
      </main>
    </div>
  );
};

export default ChatPage;