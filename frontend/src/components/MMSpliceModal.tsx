import React from 'react';

type Props = {
  displayWarn: boolean;
  setDisplayWarn: React.Dispatch<React.SetStateAction<boolean>>;
  warnProceed: () => void;
};

export const MMSpliceModal: React.FC<Props> = ({ displayWarn, setDisplayWarn, warnProceed }) => {
  if (!displayWarn) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div style={{
        background: 'rgba(0, 0, 0, 0.5)',
        position: 'fixed',
        zIndex: 9,
        width: '100%',
        height: '100%',
        top: 0,
        left: 0
      }} onClick={() => setDisplayWarn(false)}>
      </div>

      {/* Modal content */}
      <div style={{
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
      }}>
        <div style={{
          fontSize: '18px',
          fontWeight: 600,
          color: '#0f1724',
          marginBottom: '4px'
        }}>
          Warning: Experimental Feature
        </div>
        <div style={{
          fontSize: '14px',
          lineHeight: '1.6',
          color: '#5a5f7d'
        }}>
          MMSplice is a powerful neural network which consumes a large amount of system resources.<br />
          <br/>
          If you wish to use MMSplice, we recommend a minimum of 16GB of dedicated system memory. Use of MMSplice can result in
          much higher load times (up to 100 seconds), and deep intronic variants are NOT supported.<br />
          <br/>
          Please ensure the MMSplice service has been installed and is running as per the instructions in the installation manual.
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 10,
          marginTop: 8
        }}>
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
