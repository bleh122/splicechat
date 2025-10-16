import React, { useState } from 'react';
import type { Message } from '../types/chat';

type Props = { msg: Message };

export const MessageBubble: React.FC<Props> = ({ msg }) => {
  const [open, setOpen] = useState(false);

  const row: React.CSSProperties = {
    width: '100%',
    display: 'flex',
    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
    margin: '8px 0'
  };

  const bubble: React.CSSProperties = {
    maxWidth: '75%',
    borderRadius: 16,
    padding: '10px 14px',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    boxShadow: '0 1px 4px rgba(0,0,0,.06)',
    border: '1px solid rgba(0,0,0,.06)',
    background: msg.role === 'user' ? 'rgba(137,188,255,.15)' : 'rgba(255,134,225,.15)'
  };

  return (
    <div style={row}>
      <div style={bubble}>
        <div style={{ fontSize: 14 }}>{msg.content}</div>

        <div style={{ marginTop: 6, opacity: 0.6, fontSize: 12, display: 'flex', gap: 8 }}>
          <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          {msg.status === 'sending' && <span>• sending…</span>}
          {msg.status === 'error' && <span>• error</span>}
        </div>

        {msg.detailsHtml && (
          <div style={{ marginTop: 8 }}>
            <button
              onClick={() => setOpen(v => !v)}
              style={{ fontSize: 12, textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              {open ? 'Hide details' : 'Show details'}
            </button>
            {open && (
              <div
                style={{
                  marginTop: 8,
                  fontSize: 13,
                  border: '1px solid rgba(0,0,0,.08)',
                  borderRadius: 12,
                  padding: 10,
                  background: 'rgba(255,255,255,.7)'
                }}
                dangerouslySetInnerHTML={{ __html: msg.detailsHtml ?? '' }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};