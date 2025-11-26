/**
 * Message list component that displays chat conversation with auto-scroll.
 * Shows empty state when no messages and automatically scrolls to latest message.
 */

import React, { useEffect, useRef } from 'react';
import type { Message } from '../types/chat';
import { MessageBubble } from './MessageBubble';

/**
 * Props for MessageList component.
 *
 * @property {Message[]} messages - Array of messages to display
 * @property {string} [className] - Optional CSS class name
 */
type Props = { messages: Message[]; className?: string };

/**
 * Scrollable message list with empty state and auto-scroll behavior.
 *
 * Features:
 * - Auto-scrolls to bottom when new messages arrive
 * - Empty state with variant format example
 * - Renders messages using MessageBubble component
 *
 * @param {Props} props - Component props with messages and optional className
 * @returns {JSX.Element} Scrollable list of message bubbles
 */
export const MessageList: React.FC<Props> = ({ messages, className }) => {
  // Ref for auto-scrolling to bottom of message list
  const endRef = useRef<HTMLDivElement | null>(null);
  const hasMessages = messages.length > 0;

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  return (
    <div className={className ?? 'chat-scroll'}>
      {/* Empty state header - expands when no messages, shrinks when chat active */}
      <div
        className="chat-empty"
        style={{
          paddingTop: hasMessages ? 8 : '22vh',
          paddingBottom: hasMessages ? 12 : '4vh'
        }}
      >
        <div className="empty-welcome" style={{ marginBottom: '12px' }}>
          Welcome, <span style={{ color: '#10a37f' }}>User</span>
        </div>
        <div className="empty-subtitle" style={{ marginBottom: '16px' }}>
          Start a chat
        </div>
        <div className="empty-sub">
          Enter a variant to begin analysis (e.g., <code>chr1:123456:A:G</code>).
        </div>
      </div>

      {/* Render message bubbles */}
      {messages.map((m) => (
        <MessageBubble key={m.id} msg={m} />
      ))}

      {/* Invisible anchor element for auto-scroll */}
      <div ref={endRef} />
    </div>
  );
};