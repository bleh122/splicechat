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
import { HelpModal } from '../components/HelpModal';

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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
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
        <aside className={`chat-nav ${!sidebarOpen ? 'minimized' : ''}`}>
          <div className="brand">
            <div className="brand-mark"></div>
            <div className="brand-name">
              <span>Splice</span>
              <span style={{ color: '#10a37f' }}>Chat</span>
            </div>
          </div>

          <div className="sidebar-header">
            <button
              className="new-chat-btn"
              type="button"
              onClick={() => {
                stateManager.getChatContext().messages = [];
                setMessages([]);
                window.localStorage.removeItem('history');
                busy.current = false;
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              New Analysis
            </button>
          </div>

          <div className="sidebar-content">
            <nav className="nav-group">
              <div className="nav-title">Workspace</div>
              <button className="nav-item active" type="button">
                Chat
              </button>
              <button className="nav-item" type="button">
                Analysis History
              </button>
              <button className="nav-item" type="button">
                Batch Processing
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
              <button className="nav-item" type="button">
                Documentation
              </button>
            </nav>
          </div>

          <div className="sidebar-footer">
            <div style={{
              fontSize: 11,
              color: '#8e8ea0',
              padding: '8px 12px',
              marginBottom: 12,
              background: 'rgba(255,255,255,0.03)',
              borderRadius: 6,
              lineHeight: 1.4,
              borderLeft: '2px solid rgba(16, 163, 127, 0.3)'
            }}>
              <strong style={{ color: '#10a37f', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Note:</strong> Only "New Analysis" is functional. Other sidebar features are coming soon.
            </div>
            <div className="user-info">
              <div className="user-avatar">RS</div>
              <div className="user-details">
                <div className="user-name">Researcher</div>
                <div className="user-email">user@lab.edu</div>
              </div>
            </div>
          </div>

          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? "Minimize sidebar" : "Expand sidebar"}
            style={{
              left: sidebarOpen ? '244px' : '44px'
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {sidebarOpen ? (
                <path d="M11 19l-7-7 7-7m8 14l-7-7 7-7"/>
              ) : (
                <path d="M13 5l7 7-7 7M5 5l7 7-7 7"/>
              )}
            </svg>
          </button>
        </aside>

        <div style={{flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0}}>
          <main className="chat-main">
            <section className="chat-window" role="log" aria-live="polite">
              <MessageList messages={messages} className="chat-scroll" />
            </section>

            <footer className="chat-input-row">
              <div className="chat-input-wrapper">
                <ChatInput onSend={send} disabled={busy.current} mmWarn={mmWarn} mmEnabled={mmEnabled} />
              </div>
            </footer>

            {/* Help button in bottom right corner */}
            <button
              className="help-button"
              onClick={() => setHelpModalOpen(true)}
              title="Help & Information"
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: '2px solid white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                  <circle cx="12" cy="17" r="0.5" fill="currentColor"></circle>
                </svg>
              </div>
            </button>
          </main>
        </div>
      </div>

      {/* Help Modal */}
      <HelpModal isOpen={helpModalOpen} onClose={() => setHelpModalOpen(false)} />
    </div>
  );
};

export default ChatPage;
