/**
 * Modal component that warns users when they attempt to input a natural language query
 * before providing a splice altering variant.
 */

import React from 'react';

/**
 * Props for NLQueryWarningModal component.
 *
 * @property {boolean} displayWarning - Controls modal visibility
 * @property {function} setDisplayWarning - Updates modal visibility state
 */
type Props = {
  displayWarning: boolean;
  setDisplayWarning: React.Dispatch<React.SetStateAction<boolean>>;
};

/**
 * Warning modal for natural language queries without prior variant input.
 *
 * Displays when user attempts to send a natural language query before
 * submitting any genetic variant. Informs user to first input a variant
 * in the format chr:position:ref:alt (e.g., chr1:123456:A:G).
 *
 * @param {Props} props - Component props
 * @returns {JSX.Element | null} Modal overlay or null if not displayed
 */
export const NLQueryWarningModal: React.FC<Props> = ({ displayWarning, setDisplayWarning }) => {
  if (!displayWarning) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div
        style={{
          background: 'rgba(0, 0, 0, 0.5)',
          position: 'fixed',
          zIndex: 9,
          width: '100%',
          height: '100%',
          top: 0,
          left: 0
        }}
        onClick={() => setDisplayWarning(false)}
      ></div>

      {/* Modal content */}
      <div
        style={{
          border: '1px solid rgba(0,0,0,.08)',
          borderRadius: 12,
          padding: 24,
          background: '#fff',
          position: 'fixed',
          zIndex: 10,
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          maxWidth: '500px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
        }}
        id="invalid-variant-warning"
      >
        <div
          style={{
            fontSize: '18px',
            fontWeight: 600,
            color: '#0f1724',
            marginBottom: '4px'
          }}
        >
          Variant Required
        </div>

        <div
          style={{
            fontSize: '14px',
            lineHeight: '1.6',
            color: '#5a5f7d'
          }}
        >
          Please input a genetic splice variant before asking natural language queries.
          <br />
          <br />
          <strong>Expected format:</strong>{' '}
          <code
            style={{
              background: '#f5f5f5',
              padding: '2px 6px',
              borderRadius: 4,
              fontFamily: 'monospace'
            }}
          >
            chr:position:ref:alt
          </code>
          <br />
          <br />
          <strong>Example:</strong>{' '}
          <code
            style={{
              background: '#f5f5f5',
              padding: '2px 6px',
              borderRadius: 4,
              fontFamily: 'monospace'
            }}
          >
            chr1:123456:A:G
          </code>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
            marginTop: 8
          }}
        >
          <button
            onClick={() => setDisplayWarning(false)}
            title="Understood"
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
            Understood
          </button>
        </div>
      </div>
    </>
  );
};
