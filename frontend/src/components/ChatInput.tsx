/**
 * Chat input component with auto-resizing textarea and send button.
 * Supports Enter to send and Shift+Enter for new lines.
 */

import React, { useEffect, useRef, useState } from 'react';

/**
 * Props for ChatInput component.
 *
 * @property {boolean} [disabled] - Disables input when true (typically during API calls)
 * @property {(text: string) => void} onSend - Callback function when message is sent
 * @property {string} [placeholder] - Placeholder text for textarea (default: "Enter message")
 * @property {() => void} mmWarn - Triggers MMSplice warning modal when toggle is clicked
 * @property {boolean} mmEnabled - Whether MMSplice predictions are currently enabled
 */
type Props = {
  disabled?: boolean;
  onSend: (text: string) => void;
  placeholder?: string;
  mmWarn: () => void;
  mmEnabled: boolean;
};

/**
 * Auto-resizing chat input with send button.
 *
 * Features:
 * - Textarea auto-expands up to 160px height
 * - Enter sends message, Shift+Enter adds new line
 * - Disabled state prevents input and sending
 *
 * @param {Props} props - Component props
 * @returns {JSX.Element} Chat input UI with textarea and send button
 */
export const ChatInput: React.FC<Props> = ({
  disabled,
  onSend,
  placeholder = 'Enter message',
  mmWarn,
  mmEnabled
}) => {
  const [value, setValue] = useState('');
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.height = '0px';
    const h = ref.current.scrollHeight;
    ref.current.style.height = Math.min(h, 160) + 'px';
  }, [value]);

  /**
   * Sends the message if input is not empty.
   * Clears the input field after sending.
   */
  const trySend = () => {
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue('');
  };

  /**
   * Handles keyboard events in the textarea.
   * Enter sends the message, Shift+Enter adds a new line.
   *
   * @param {React.KeyboardEvent<HTMLTextAreaElement>} e - Keyboard event
   */
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      trySend();
    }
  };

  return (
    <div
      style={{
        border: '1px solid rgba(16, 163, 127, 0.2)',
        borderRadius: 12,
        padding: 14,
        background: '#fff',
        display: 'flex',
        gap: 10,
        alignItems: 'center',
        boxShadow: '0 8px 24px rgba(16, 163, 127, 0.08), 0 4px 12px rgba(0, 0, 0, 0.06)',
        transition: 'all 0.2s ease',
        cursor: 'text'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 12px 32px rgba(16, 163, 127, 0.12), 0 6px 16px rgba(0, 0, 0, 0.08)';
        e.currentTarget.style.borderColor = 'rgba(16, 163, 127, 0.3)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(16, 163, 127, 0.08), 0 4px 12px rgba(0, 0, 0, 0.06)';
        e.currentTarget.style.borderColor = 'rgba(16, 163, 127, 0.2)';
      }}
      onClick={() => ref.current?.focus()}
    >
      <textarea
        className="chat-textarea"
        ref={ref}
        rows={1}
        placeholder={placeholder}
        disabled={disabled}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        style={{
          flex: 1,
          resize: 'none',
          outline: 'none',
          border: 'none',
          background: 'transparent',
          fontSize: 14,
          lineHeight: '20px',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
          color: '#1f2440',
          padding: 0
        }}
      />
      <button
        onClick={mmWarn}
        title="Toggle MMSplice predictions"
        style={{
          padding: '10px 20px',
          borderRadius: 6,
          border: '1px solid',
          borderColor: mmEnabled ? '#10a37f' : '#d1d5db',
          cursor: 'pointer',
          background: mmEnabled ? '#10a37f' : '#fff',
          color: mmEnabled ? '#fff' : '#6b7280',
          fontSize: '14px',
          fontWeight: 500,
          transition: 'all 0.2s ease',
          boxShadow: mmEnabled ? '0 1px 3px rgba(16, 163, 127, 0.3)' : 'none'
        }}
        onMouseEnter={(e) => {
          if (!mmEnabled) {
            e.currentTarget.style.background = '#f9fafb';
            e.currentTarget.style.borderColor = '#9ca3af';
          } else {
            e.currentTarget.style.background = '#0e8c6f';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(16, 163, 127, 0.4)';
          }
        }}
        onMouseLeave={(e) => {
          if (!mmEnabled) {
            e.currentTarget.style.background = '#fff';
            e.currentTarget.style.borderColor = '#d1d5db';
          } else {
            e.currentTarget.style.background = '#10a37f';
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(16, 163, 127, 0.3)';
          }
        }}
      >
        {mmEnabled ? 'MMSplice On' : 'MMSplice Off'}
      </button>
      <button
        onClick={trySend}
        disabled={disabled || !value.trim()}
        title="Send message (Enter)"
        style={{
          padding: '10px',
          borderRadius: 6,
          border: 'none',
          cursor: disabled || !value.trim() ? 'not-allowed' : 'pointer',
          background: disabled || !value.trim() ? '#6b9082' : '#10a37f',
          color: '#fff',
          fontSize: '14px',
          fontWeight: 500,
          transition: 'all 0.2s ease',
          boxShadow: disabled || !value.trim() ? 'none' : '0 1px 3px rgba(16, 163, 127, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        onMouseEnter={(e) => {
          if (!disabled && value.trim()) {
            e.currentTarget.style.background = '#0e8c6f';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(16, 163, 127, 0.4)';
          }
        }}
        onMouseLeave={(e) => {
          if (!disabled && value.trim()) {
            e.currentTarget.style.background = '#10a37f';
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(16, 163, 127, 0.3)';
          }
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="5" y1="12" x2="19" y2="12"></line>
          <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
      </button>
    </div>
  );
};
