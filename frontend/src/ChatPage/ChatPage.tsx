/* eslint-disable sort-imports */
import React, { useState } from 'react';
import type { Message } from '../types/chat';
import { ChatInput } from '../components/ChatInput';
import { MessageList } from '../components/MessageList';
import './ChatPage.css';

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

    // Fake assistant reply (replace with backend later)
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
          <div>
            <div><strong>RAW DATA</strong></div>
            <ul>
              <li>SpliceAI: 0.92 (High)</li>
              <li>MMSplice ΔLogit: 1.21 (Moderate)</li>
              <li>GTEx: High expression (brain)</li>
            </ul>
            <div style="margin-top:6px;"><strong>AI REASONING</strong></div>
            <div>High SpliceAI + moderate MMSplice + relevant GTEx → likely splice disruption.</div>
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
          <ChatInput onSend={send} disabled={busy} />
        </footer>
      </main>
    </div>
  );
};

export default ChatPage;