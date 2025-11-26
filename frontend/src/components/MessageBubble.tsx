/**
 * Message bubble component for chat interface.
 * Displays user and assistant messages with optional expandable details.
 */

import React, { useState } from 'react';
import Markdown from 'react-markdown';
import type { Message } from '../types/chat';

/**
 * Props for MessageBubble component.
 *
 * @property {Message} msg - Message data to display
 */
type Props = { msg: Message };

/**
 * Chat message bubble with Markdown support and expandable details.
 *
 * Features:
 * - User messages align right with blue gradient background
 * - Assistant messages align left with white gradient background
 * - Markdown rendering for formatted content
 * - Collapsible details section for additional information
 * - Status indicators (sending, error)
 * - Timestamp display
 *
 * @param {Props} props - Component props with message data
 * @returns {JSX.Element} Styled message bubble
 */
export const MessageBubble: React.FC<Props> = ({ msg }) => {
  // Track whether details section is expanded
  const [open, setOpen] = useState(false);

  const row: React.CSSProperties = {
    width: '100%',
    display: 'flex',
    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
    margin: '10px 0'
  };

  const bubble: React.CSSProperties = {
    maxWidth: '80%',
    borderRadius: 16,
    padding: '12px 16px',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    backdropFilter: 'blur(10px)',
    border:
      msg.role === 'user'
        ? '1px solid rgba(16, 163, 127, 0.2)'
        : '1px solid rgba(0,0,0,0.06)',
    boxShadow:
      msg.role === 'user'
        ? '0 2px 8px rgba(16, 163, 127, 0.12), 0 1px 3px rgba(16, 163, 127, 0.08)'
        : '0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.03)',
    fontSize: 14,
    lineHeight: '20px',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    color: '#1f2440',
    background:
      msg.role === 'user'
        ? 'linear-gradient(135deg, rgba(16, 163, 127, 0.12), rgba(16, 163, 127, 0.06))'
        : 'linear-gradient(135deg, #ffffff, #fafbfc)',
    transition: 'all 0.2s ease'
  };

  const meta: React.CSSProperties = {
    marginTop: 4,
    opacity: 0.55,
    fontSize: 11.5,
    display: 'flex',
    gap: 6,
    alignItems: 'center'
  };

  const toggleBtn: React.CSSProperties = {
    fontSize: 12,
    textDecoration: 'underline',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#2b4ec2',
    opacity: 0.8,
    padding: 0
  };

  const detailsBox: React.CSSProperties = {
    marginTop: 6,
    fontSize: 13,
    border: '1px solid rgba(0,0,0,0.05)',
    borderRadius: 12,
    padding: '8px 10px',
    background: 'rgba(255,255,255,0.9)',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)'
  };

  return (
    <div style={row}>
      <div style={bubble} className="prompt-response">
        {/* Main message content */}
        <div>
          <Markdown>{msg.content}</Markdown>
        </div>

        {/* Timestamp and status indicators */}
        <div style={meta}>
          <span>
            {new Date(msg.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
          {msg.status === 'sending' && <span>• sending…</span>}
          {msg.status === 'error' && <span>• error</span>}
        </div>

        {/* Expandable details section */}
        {msg.detailsHtml && (
          <div style={{ marginTop: 8 }}>
            <button onClick={() => setOpen((v) => !v)} style={toggleBtn}>
              {open ? 'Hide details' : 'Show details'}
            </button>
            {open && (
              <div style={detailsBox}>
                <div style={{ all: 'initial' }}>
                  <Markdown>{msg.detailsHtml}</Markdown>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};