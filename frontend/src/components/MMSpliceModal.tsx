type Props = {
  displayWarn: boolean;
  setDisplayWarn: React.Dispatch<React.SetStateAction<boolean>>;
  warnProceed: () => void;
};

export const MMSpliceModal: React.FC<Props> = ({ displayWarn, setDisplayWarn, warnProceed }) => {
  return (
    <div>
      {displayWarn && <div style={{
        border: '1px solid rgba(0,0,0,.12)',
        borderRadius: 16,
        padding: 25,
        background: 'rgba(255,255,255,1)',
        position: 'fixed',
        zIndex: 10,
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        display: 'flex',
        flexDirection: 'column',
        gap: 8
      }}>
        <div className="empty-title">Warning! Enabling Experimental Feature.</div>
        <div className="empty-sub">MMSplice is a powerful neural network which consumes a large amount of system resources.<br />
          <br/>
          If you wish to use MMSplice, we recommend a minimum of 16GB of dedicated system memory. Use of MMSplice can result in
          much higher load times (up to 100 seconds), and deep intronic variants are NOT supported.<br />
          <br/>
          Please ensure the MMSplice service has been installed and is running as per the instructions in the installation manual.
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
          padding: 20,
          paddingBottom: 5
        }}>
          <button
            onClick={() => setDisplayWarn(false)}
            title="Cancel"
            style={{
              padding: '8px 12px',
              borderRadius: 12,
              border: 'none',
              cursor: 'pointer',
              background: '#8B0000',
              color: '#fff',
              transition: 'all 0.2s ease'
            }}
          >
            Go back
          </button>
          <button
            onClick={warnProceed}
            title="Proceed"
            style={{
              padding: '8px 12px',
              borderRadius: 12,
              border: 'none',
              cursor: 'pointer',
              background: '#3CB371',
              color: '#fff',
              transition: 'all 0.2s ease'
            }}
          >
            Proceed
          </button>
        </div>
      </div>}
    </div>
  );
};