import './App.css';
import ChatPage from './ChatPage/ChatPage';
import { StateManager } from './ChatPage/StateManager';
import { useRef, useState } from 'react';
import { MMSpliceModal } from './components/MMSpliceModal';

function App() {
  const stateManager = useRef(new StateManager());
  const [displayWarn, setDisplayWarn] = useState(false);
  const [mmSpliceEnabled, setMMSpliceEnabled] = useState(false);

  const prevSessionChatHistory = window.localStorage.getItem('history');
  if (prevSessionChatHistory) {
    stateManager.current.getChatContext().createChatFromJSON(JSON.parse(prevSessionChatHistory), mmSpliceEnabled);
  }

  const warnProceed = () => {
    if (mmSpliceEnabled) {
      setMMSpliceEnabled(false);
    } else {
      if (!displayWarn) {
        setDisplayWarn(true);
      } else {
        setMMSpliceEnabled(true);
        setDisplayWarn(false);
      }
    }
  };

  return (
    <>
      <ChatPage stateManager={stateManager.current} mmWarn={warnProceed} mmEnabled={mmSpliceEnabled} />
      {displayWarn && <div style={{
        background: 'rgba(255,255,255,.75)',
        position: 'fixed',
        zIndex: 9,
        width: '100%',
        height: '100%'
      }}>
      </div>}
      <MMSpliceModal displayWarn={displayWarn} setDisplayWarn={setDisplayWarn} warnProceed={warnProceed} />
    </>
  );
}

export default App;
