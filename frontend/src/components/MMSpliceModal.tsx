/**
 * Warning modal for MMSplice feature activation.
 * Displays system requirements and performance warnings before enabling MMSplice predictions.
 */

import React from 'react';

/**
 * Props for MMSpliceModal component.
 *
 * @property {boolean} displayWarn - Whether the warning modal is currently visible
 * @property {React.Dispatch<React.SetStateAction<boolean>>} setDisplayWarn - Function to update modal visibility
 * @property {() => void} warnProceed - Callback function when user confirms they want to enable MMSplice
 */
type Props = {
  displayWarn: boolean;
  setDisplayWarn: React.Dispatch<React.SetStateAction<boolean>>;
  warnProceed: () => void;
};

/**
 * Warning modal for MMSplice activation.
 *
 * Displays critical information about:
 * - System requirements (16GB RAM minimum)
 * - Performance impact (up to 100s processing time)
 * - Feature limitations (no deep intronic variants)
 * - Installation prerequisites
 *
 * @param {Props} props - Component props
 * @returns {JSX.Element | null} Modal overlay or null if not displayed
 */
export const MMSpliceModal: React.FC<Props> = ({ displayWarn, setDisplayWarn, warnProceed }) => {
  if (!displayWarn) return null;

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
        onClick={() => setDisplayWarn(false)}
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
          maxWidth: '550px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
        }}
        id="mmsplice-warning-modal"
      >
        <h3
          style={{
            fontSize: '18px',
            fontWeight: 600,
            color: '#0f1724',
            marginBottom: '0px'
          }}
        >
          Warning: Experimental Feature
        </h3>
        <p
          style={{
            fontSize: '14px',
            lineHeight: '1.6',
            color: '#5a5f7d'
          }}
        >
          MMSplice is a powerful neural network which consumes a large amount of system resources.
          <br />
          <br />
          If you wish to use MMSplice, we recommend a minimum of 16GB of dedicated system memory. Use of MMSplice can result in
          much higher load times (up to 100 seconds), and deep intronic variants are NOT supported.
          <br />
          <br />
          Please ensure the MMSplice service has been installed and is running as per the instructions in the installation manual.
        </p>
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 10
          }}
        >
          <button
            onClick={() => setDisplayWarn(false)}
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
            Go back
          </button>
          <button
            onClick={warnProceed}
            title="Proceed"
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
            Proceed
          </button>
        </div>
      </div>
    </>
  );
};
