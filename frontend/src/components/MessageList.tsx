import React, { useEffect, useRef } from 'react';
import type { Message } from '../types/chat';
import { MessageBubble } from './MessageBubble';

type Props = { messages: Message[] };

export const MessageList: React.FC<Props> = ({ messages }) => {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px' }}>
      {messages.map(m => <MessageBubble key={m.id} msg={m} />)}
      <div ref={endRef} />
    </div>
  );
};