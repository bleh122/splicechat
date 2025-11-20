/**
 * Main chat interface for genomic variant analysis.
 * Handles user input, variant queries, and displays AI-powered analysis results.
 */

import './ChatPage.css';
import React, { useRef, useState } from 'react';
import { StateManager, type WrappedQueryResponse } from './StateManager';
import type { CallOptions } from '../../../backend/apis/common';
import { ChatInput } from '../components/ChatInput';
import type { Message } from '../types/chat';
import { MessageList } from '../components/MessageList';
import type { PangolinResult } from '../../../backend/apis/pangolin';
import type { SpliceAIResult } from '../../../backend/apis/spliceai';
import { isValidVariant } from '../../../backend/src/queryValidator';
import type { MMSpliceResult } from '../../../backend/apis/mmsplice';

const serverIP: string =
  import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:8080';

/**
 * Props for ChatPage component.
 *
 * @property {StateManager} stateManager - State manager for chat history and context
 * @property {() => void} mmWarn - triggers warning modal
 * @property {boolean} mmEnabled - boolean of whether mmSplice is enabled or disabled
 * @property {function} setDisplayNLWarning - Updates NL query warning modal visibility state
 */
interface ChatPageProps {
  stateManager: StateManager;
  mmWarn: () => void;
  mmEnabled: boolean;
  setDisplayNLWarning: React.Dispatch<React.SetStateAction<boolean>>;
}

/**
 * Generates a unique identifier for messages.
 *
 * @returns {string} Random alphanumeric ID
 */
function uid() {
  return Math.random().toString(36).slice(2);
}

/**
 * Chat page component for variant analysis interface.
 *
 * Provides a conversational UI for:
 * - Submitting genetic variants for analysis
 * - Asking natural language questions about results
 * - Viewing SpliceAI and Pangolin predictions
 * - Accessing external genomics resources
 *
 * @param {ChatPageProps} props - Component props with state manager
 * @returns {JSX.Element} Chat interface with sidebar navigation and message area
 */
const ChatPage: React.FC<ChatPageProps> = ({ stateManager: stateManager, mmWarn: mmWarn, mmEnabled: mmEnabled, setDisplayNLWarning: setDisplayNLWarning }) => {
  const [messages, setMessages] = useState<Message[]>(
    stateManager.getChatContext().createDisplayMessageObjects()
  );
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

    if (!isValidVariant(text) && messages.length == 0) {
      setDisplayNLWarning(true);
      return;
    }

    const pendingMsg: Message = {
      id: uid(),
      role: 'assistant',
      content: 'Waiting for response from server...',
      createdAt: Date.now(),
      status: 'sending'
    };

    setMessages((prev) => [...prev, userMsg, pendingMsg]);
    busy.current = true;

    const chatContext = stateManager.getChatContext();

    // add logic for optional params of CallOptions later
    let variantTarget: undefined | CallOptions = undefined;

    if (isValidVariant(text)) {
      variantTarget = {
        hg: 38,
        variant: text
      };
    }

    chatContext.processNewMessage(text, variantTarget, mmEnabled);
    if (variantTarget === undefined) {
      chatContext.processNewReponse({
        pangolin_result: chatContext.messages[-2]?.prev_results
          ?.pangolin as PangolinResult,
        spliceai_result: chatContext.messages[-2]?.prev_results
          ?.splice_ai as SpliceAIResult,
        mmsplice_result: chatContext.messages[-2]?.prev_results?.mmsplice as MMSpliceResult[],
        llm: { text: '' }
      });
    }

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
        console.log(data.response);
        chatContext.processNewReponse(data.response);

        setMessages(chatContext.createDisplayMessageObjects());
        window.localStorage.setItem(
          'history',
          JSON.stringify(stateManager.getChatContext().serialiseChatToJSON())
        );
      });

    busy.current = false;
  };

  return (
    <div className="chat-page">
      <div className="chat-shell">
        <aside className="chat-nav">
          <div>
            <div className="brand">
              <div className="brand-mark">🧬</div>
              <div className="brand-name">SpliceChat</div>
            </div>

            <nav className="nav-group">
              <div className="nav-title">Navigation</div>
              <button className="nav-item active" type="button">
                💬 Chat
              </button>
              <button className="nav-item" type="button">
                📜 History
              </button>
              <button className="nav-item" type="button">
                🧫 Datasets
              </button>
              <button className="nav-item" type="button">
                📈 Analytics
              </button>
            </nav>

            <nav className="nav-group">
              <div className="nav-title">Resources</div>
              <a
                className="nav-item link"
                href="https://spliceailookup.broadinstitute.org/"
                target="_blank"
                rel="noreferrer"
              >
                SpliceAI Lookup
              </a>
              <a
                className="nav-item link"
                href="https://biomni.stanford.edu/"
                target="_blank"
                rel="noreferrer"
              >
                Biomni Portal
              </a>
            </nav>
          </div>
        </aside>

        <main className="chat-main">
          <section className="chat-window" role="log" aria-live="polite">
            <MessageList messages={messages} className="chat-scroll" />
          </section>

          <footer className="chat-input-row">
            <ChatInput onSend={send} disabled={busy.current} mmWarn={mmWarn} mmEnabled={mmEnabled} />
          </footer>
        </main>
      </div>
    </div>
  );
};

export default ChatPage;
