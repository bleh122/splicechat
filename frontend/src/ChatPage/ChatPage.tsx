/* eslint-disable sort-imports */
import './ChatPage.css';
import React, { useState } from 'react';
import type { Message } from '../types/chat';
import { ChatInput } from '../components/ChatInput';
import { MessageList } from '../components/MessageList';

function uid() {
  return Math.random().toString(36).slice(2);
}

const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);

  const send = async (text: string) => {
    const userMsg: Message = {
      id: uid(),
      role: 'user',
      content: text,
      createdAt: Date.now(),
      status: 'sent'
    };
    setMessages((prev) => [...prev, userMsg]);
    setBusy(true);

    try {
      const assistant: Message = {
        id: uid(),
        role: 'assistant',
        content:
          'Variant received. (Demo) Short summary appears here.\nClick \'Show details\' for raw data + reasoning.',
        createdAt: Date.now(),
        status: 'sent',
        detailsHtml: `
          <div class="details-content">
            <strong>RAW DATA</strong>
            <ul>
              <li>SpliceAI: <code>0.92</code> (High)</li>
              <li>MMSplice ΔLogit: <code>1.21</code> (Moderate)</li>
              <li>GTEx: High expression (brain)</li>
            </ul>
            <strong>AI REASONING</strong>
            <p>High <code>SpliceAI</code> + moderate <code>MMSplice</code> + relevant <code>GTEx</code> → likely splice disruption.</p>
          </div>
        `
      };
      await new Promise((r) => setTimeout(r, 400));
      setMessages((prev) => [...prev, assistant]);
    } finally {
      setBusy(false);
    }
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
              <button className="nav-item active" type="button">💬 Chat</button>
              <button className="nav-item" type="button">📜 History</button>
              <button className="nav-item" type="button">🧫 Datasets</button>
              <button className="nav-item" type="button">📈 Analytics</button>
            </nav>

            <nav className="nav-group">
              <div className="nav-title">Resources</div>
              <a className="nav-item link" href="https://spliceailookup.broadinstitute.org/" target="_blank" rel="noreferrer">SpliceAI Lookup</a>
              <a className="nav-item link" href="https://biomni.stanford.edu/" target="_blank" rel="noreferrer">Biomni Portal</a>
            </nav>
          </div>

          <nav className="nav-group user-nav">
            <div className="nav-title">Account</div>
            <button className="nav-item" type="button">Settings</button>
            <button className="nav-item" type="button">Logout</button>
            <div className="app-version">v0.1.0</div>
          </nav>
        </aside>

        <main className="chat-main">
          <section className="chat-window" role="log" aria-live="polite">
            <MessageList messages={messages} className="chat-scroll" />
          </section>

          <footer className="chat-input-row">
            <ChatInput onSend={send} disabled={busy} />
          </footer>
        </main>
      </div>
    </div>
  );
};

export default ChatPage;