/**
 * Modal component that confirms if user wants to start a new analysis session.
 * Warns that current chat history will be lost.
 */

import React from 'react';

/**
 * Props for NewAnalysisModal component.
 *
 * @property {boolean} isOpen - Controls modal visibility
 * @property {function} onClose - Closes the modal without action
 * @property {function} onConfirm - Confirms and starts new analysis
 */
type Props = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

/**
 * Confirmation modal for starting a new analysis session.
 *
 * Displays when user clicks "New Analysis" button. Warns that starting
 * a new session will clear the current chat history and cannot be undone.
 *
 * @param {Props} props - Component props
 * @returns {JSX.Element | null} Modal overlay or null if not open
 */
export const NewAnalysisModal: React.FC<Props> = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div
        style={{
          background: 'rgba(0, 0, 0, 0.5)',
          position: 'fixed',
          zIndex: 999,
          width: '100%',
          height: '100%',
          top: 0,
          left: 0
        }}
        onClick={onClose}
      ></div>

      {/* Modal content */}
      <div
        style={{
          border: '1px solid rgba(0,0,0,.08)',
          borderRadius: 12,
          padding: 24,
          background: '#fff',
          position: 'fixed',
          zIndex: 1000,
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          maxWidth: '450px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
        }}
      >
        <div
          style={{
            fontSize: '18px',
            fontWeight: 600,
            color: '#0f1724',
            marginBottom: '4px'
          }}
        >
          Reset Chat?
        </div>

        <div
          style={{
            fontSize: '14px',
            lineHeight: '1.6',
            color: '#5a5f7d'
          }}
        >
          Resetting will clear your current chat history. This action cannot be undone.
          <br />
          <br />
          Are you sure you want to continue?
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 10,
            marginTop: 8
          }}
        >
          <button
            onClick={onClose}
            title="Cancel"
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              border: '1px solid #d1d5db',
              cursor: 'pointer',
              background: '#fff',
              color: '#374151',
              fontSize: '14px',
              fontWeight: 500,
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#f9fafb';
              e.currentTarget.style.borderColor = '#9ca3af';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#fff';
              e.currentTarget.style.borderColor = '#d1d5db';
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            title="Reset Chat"
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              background: '#10a37f',
              color: '#fff',
              fontSize: '14px',
              fontWeight: 500,
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(16, 163, 127, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#0e8c6f';
              e.currentTarget.style.boxShadow = '0 2px 4px rgba(16, 163, 127, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#10a37f';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(16, 163, 127, 0.3)';
            }}
          >
            Reset
          </button>
        </div>
      </div>
    </>
  );
};
