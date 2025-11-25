/**
 * Help modal component providing information about SpliceChat.
 * Displays usage instructions, features, and MMSplice system requirements.
 */

import React from 'react';

/**
 * Props for HelpModal component.
 *
 * @property {boolean} isOpen - Whether the modal is currently visible
 * @property {() => void} onClose - Callback function when modal is closed
 */
type Props = {
  isOpen: boolean;
  onClose: () => void;
};

/**
 * Help modal displaying SpliceChat information and usage guide.
 *
 * Provides:
 * - Overview of SpliceChat's purpose
 * - Step-by-step usage instructions
 * - Key features list
 * - MMSplice requirements and warnings
 *
 * @param {Props} props - Component props
 * @returns {JSX.Element | null} Modal overlay or null if closed
 */
export const HelpModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          zIndex: 999
        }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'linear-gradient(to bottom, #ffffff, #fafbfc)',
          borderRadius: 16,
          padding: 0,
          maxWidth: 560,
          width: '88%',
          maxHeight: '80vh',
          overflowY: 'auto',
          zIndex: 1000,
          boxShadow: '0 20px 60px rgba(0,0,0,0.15), 0 0 1px rgba(0,0,0,0.1)',
          border: '1px solid rgba(0,0,0,0.06)'
        }}
        id="help-modal"
      >
        {/* Header with gradient background */}
        <div
          style={{
            background: 'linear-gradient(135deg, #10a37f 0%, #0e8c6f 100%)',
            padding: '24px 32px',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            position: 'relative'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ margin: 0, fontSize: 26, fontWeight: 600, color: '#ffffff' }}>
              About SpliceChat
            </h2>
            <span
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: 'rgba(255,255,255,0.85)',
                background: 'rgba(255,255,255,0.15)',
                padding: '4px 12px',
                borderRadius: 12
              }}
            >
              v1.0
            </span>
          </div>
          <p
            style={{
              margin: '12px 0 0 0',
              fontSize: 15,
              lineHeight: 1.5,
              color: 'rgba(255,255,255,0.95)'
            }}
          >
            AI-powered assistant for evaluating splice-altering variants
          </p>
        </div>

        <div style={{ padding: '28px 32px' }}>

          <div
            style={{
              marginBottom: 24,
              padding: '20px',
              background: 'rgba(16, 163, 127, 0.04)',
              borderRadius: 12,
              border: '1px solid rgba(16, 163, 127, 0.1)'
            }}
          >
            <h3
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: '#0f1724',
                marginBottom: 10,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <span
                style={{
                  width: 4,
                  height: 20,
                  background: '#10a37f',
                  borderRadius: 2
                }}
              ></span>
              What is SpliceChat?
            </h3>
            <p
              style={{
                fontSize: 14,
                lineHeight: 1.7,
                color: '#475569',
                margin: 0
              }}
            >
              SpliceChat is a specialized genomics analysis tool that helps researchers and clinicians evaluate genetic variants
              that may affect RNA splicing. It combines advanced machine learning models (SpliceAI, Pangolin, and MMSplice) with
              AI-powered natural language processing to provide comprehensive splice variant analysis and interpretation.
            </p>
          </div>

          <div style={{ marginBottom: 24 }}>
            <h3
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: '#0f1724',
                marginBottom: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <span
                style={{
                  width: 4,
                  height: 20,
                  background: '#10a37f',
                  borderRadius: 2
                }}
              ></span>
              How to Use
            </h3>
            <ol style={{ fontSize: 14, lineHeight: 1.7, color: '#475569', paddingLeft: 20, margin: 0 }}>
              <li style={{ marginBottom: 8 }}>
                <strong>Enter a variant:</strong> Input a genetic variant in the format <code style={{
                  background: '#f1f5f9',
                  padding: '2px 6px',
                  borderRadius: 4,
                  fontFamily: 'monospace'
                }}>chr:position:ref:alt</code> (e.g., <code style={{
                  background: '#f1f5f9',
                  padding: '2px 6px',
                  borderRadius: 4,
                  fontFamily: 'monospace'
                }}>chr1:123456:A:G</code>)
              </li>
              <li style={{ marginBottom: 8 }}>
                <strong>Review predictions:</strong> The system will analyze the variant using multiple splice prediction models
              </li>
              <li style={{ marginBottom: 8 }}>
                <strong>Ask questions:</strong> Use natural language to ask follow-up questions about the results
              </li>
              <li>
                <strong>Enable MMSplice (optional):</strong> Toggle MMSplice for additional tissue-specific predictions
              </li>
            </ol>
          </div>

          <div style={{ marginBottom: 24 }}>
            <h3
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: '#0f1724',
                marginBottom: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <span
                style={{
                  width: 4,
                  height: 20,
                  background: '#10a37f',
                  borderRadius: 2
                }}
              ></span>
              Key Features
            </h3>
            <ul style={{ fontSize: 14, lineHeight: 1.7, color: '#475569', paddingLeft: 20, margin: 0 }}>
              <li style={{ marginBottom: 6 }}>Multi-model splice variant prediction (SpliceAI, Pangolin)</li>
              <li style={{ marginBottom: 6 }}>Optional MMSplice tissue-specific analysis</li>
              <li style={{ marginBottom: 6 }}>AI-powered natural language Q&A</li>
              <li>Interactive conversational interface</li>
            </ul>
          </div>

          <div style={{ marginBottom: 24 }}>
            <h3
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: '#0f1724',
                marginBottom: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <span
                style={{
                  width: 4,
                  height: 20,
                  background: '#10a37f',
                  borderRadius: 2
                }}
              ></span>
              About MMSplice
            </h3>
            <p
              style={{
                fontSize: 14,
                lineHeight: 1.7,
                color: '#475569',
                margin: 0,
                marginBottom: 12
              }}
            >
              MMSplice is an advanced neural network that provides tissue-specific splice prediction analysis.
              This is an optional feature that can be toggled using the MMSplice button in the input area.
            </p>
            <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 8, padding: 12, marginBottom: 12 }}>
              <strong style={{ fontSize: 14, color: '#92400e', display: 'block', marginBottom: 6 }}>System Requirements</strong>
              <ul style={{ fontSize: 13, lineHeight: 1.6, color: '#78350f', paddingLeft: 20, margin: 0 }}>
                <li>Minimum 16GB of dedicated system memory</li>
                <li>Processing time up to 100 seconds per query</li>
                <li>Deep intronic variants are NOT supported</li>
              </ul>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.6, color: '#64748b', margin: 0, fontStyle: 'italic' }}>
              <strong>Note:</strong> MMSplice service must be installed and running separately.
            Please refer to the installation manual for setup instructions before enabling this feature.
            </p>
          </div>

        </div>

        {/* Footer with close button */}
        <div
          style={{
            padding: '20px 32px',
            borderTop: '1px solid rgba(0,0,0,0.06)',
            background: '#fafbfc'
          }}
        >
          <button
            onClick={onClose}
            style={{
              width: '100%',
              padding: '14px 24px',
              background: 'linear-gradient(135deg, #10a37f 0%, #0e8c6f 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(16, 163, 127, 0.25)',
              letterSpacing: '0.3px'
            }}
            title="Close Info"
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(16, 163, 127, 0.35)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 163, 127, 0.25)';
            }}
          >
            Got it!
          </button>
        </div>
      </div>
    </>
  );
};
