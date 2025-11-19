/**
 * Chat input component with auto-resizing textarea and send button.
 * Supports Enter to send and Shift+Enter for new lines.
 */

import React, { useEffect, useRef, useState } from 'react';

/**
 * Props for ChatInput component.
 *
 * @property {boolean} [disabled] - Disables input when true
 * @property {function} onSend - Callback when message is sent
 * @property {string} [placeholder] - Placeholder text (default: "Enter message")
 */
type Props = {
  disabled?: boolean;
  onSend: (text: string) => void;
  placeholder?: string;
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
  placeholder = 'Enter message'
}) => {
  const [value, setValue] = useState('');
  const [MMSpliceEnabled, setMMSpliceEnabled] = useState(false);
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.height = '0px';
    const h = ref.current.scrollHeight;
    ref.current.style.height = Math.min(h, 160) + 'px';
  }, [value]);

  const trySend = () => {
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue('');
  };

  const toggleMMSpliceWarn = () => {
    if (MMSpliceEnabled) {
      // simply disable mmsplice
      setMMSpliceEnabled(false);
    } else {
      // show warning
      setMMSpliceEnabled(true);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      trySend();
    }
  };

  return (
    <div
      style={{
        border: '1px solid rgba(0,0,0,.12)',
        borderRadius: 16,
        padding: 8,
        background: 'rgba(255,255,255,.75)',
        display: 'flex',
        gap: 8,
        alignItems: 'flex-end'
      }}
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
          color: '#1f2440'
        }}
      />
      <button
        onClick={toggleMMSpliceWarn}
        disabled={disabled || !value.trim()}
        title="MMSplice"
        style={{
          padding: '8px 12px',
          borderRadius: 12,
          border: 'none',
          cursor: 'pointer',
          background: !MMSpliceEnabled ? '#8B0000' : '#3CB371',
          color: '#fff',
          opacity: disabled || !value.trim() ? 0.6 : 1,
          transition: 'all 0.2s ease'
        }}
      >
        { !MMSpliceEnabled ? 'MMSplice Disabled' : 'MMSplice Enabled' }
      </button>
      <button
        onClick={trySend}
        disabled={disabled || !value.trim()}
        title="Send"
        style={{
          padding: '8px 12px',
          borderRadius: 12,
          border: 'none',
          cursor: 'pointer',
          background: '#89BCFF',
          color: '#fff',
          opacity: disabled || !value.trim() ? 0.6 : 1,
          transition: 'all 0.2s ease'
        }}
      >
        Send
      </button>
    </div>
  );
};
