import React, { useEffect, useRef } from 'react';
import type { Message } from '../types/chat';
import { MessageBubble } from './MessageBubble';

type Props = { messages: Message[]; className?: string };

export const MessageList: React.FC<Props> = ({ messages, className }) => {
  const endRef = useRef<HTMLDivElement | null>(null);
  const hasMessages = messages.length > 0;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  return (
    <div className={className ?? 'chat-scroll'}>
      {/* Empty-state header that also stays as a small header when messages exist */}
      <div
        className="chat-empty"
        style={{
          paddingTop: hasMessages ? 8 : '22vh',
          paddingBottom: hasMessages ? 12 : '4vh'
        }}
      >
        <div className="empty-icon">🧬</div>
        <div className="empty-title">Start a chat</div>
        <div className="empty-sub">
          Enter a variant (e.g., <code>chr1:123456:A:G</code>).
        </div>
      </div>

      {messages.map((m) => (
        <MessageBubble key={m.id} msg={m} />
      ))}
      <div ref={endRef} />
    </div>
  );
};