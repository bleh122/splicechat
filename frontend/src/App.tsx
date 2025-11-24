/**
 * Main application component for SpliceChat.
 * Manages global state for chat session, MMSplice feature toggle, and modal displays.
 */

import './App.css';
import ChatPage from './ChatPage/ChatPage';
import { StateManager } from './ChatPage/StateManager';
import { useRef, useState } from 'react';
import { MMSpliceModal } from './components/MMSpliceModal';
import { NLQueryWarningModal } from './components/NLQueryWarningModal';

/**
 * Root application component.
 *
 * Manages:
 * - Chat state persistence via localStorage
 * - MMSplice feature toggle with warning modal
 * - Natural language query warning modal
 * - State manager for chat context and message history
 *
 * @returns {JSX.Element} Application root with ChatPage and modals
 */
const App = function () {
  // Persistent state manager for chat context (survives re-renders)
  const stateManager = useRef(new StateManager());

  // MMSplice warning modal visibility
  const [displayWarn, setDisplayWarn] = useState(false);

  // MMSplice feature enabled state
  const [mmSpliceEnabled, setMMSpliceEnabled] = useState(false);

  // Natural language query warning modal visibility
  const [displayNLWarning, setDisplayNLWarning] = useState(false);

  // Restore chat history from previous session if available
  const prevSessionChatHistory = window.localStorage.getItem('history');
  if (prevSessionChatHistory) {
    stateManager.current.getChatContext().createChatFromJSON(JSON.parse(prevSessionChatHistory), mmSpliceEnabled);
  }

  /**
   * Handles MMSplice toggle with warning confirmation flow.
   * - If already enabled: immediately disable
   * - If not enabled and first click: show warning modal
   * - If warning displayed and clicked again: enable MMSplice and hide modal
   */
  const warnProceed = function () {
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
      <ChatPage
        stateManager={stateManager.current}
        mmWarn={warnProceed}
        mmEnabled={mmSpliceEnabled}
        setDisplayNLWarning={setDisplayNLWarning}
      />
      {/* Semi-transparent overlay when MMSplice warning modal is displayed */}
      {displayWarn && (
        <div
          style={{
            background: 'rgba(255,255,255,.75)',
            position: 'fixed',
            zIndex: 9,
            width: '100%',
            height: '100%'
          }}
        ></div>
      )}
      <MMSpliceModal displayWarn={displayWarn} setDisplayWarn={setDisplayWarn} warnProceed={warnProceed} />
      <NLQueryWarningModal displayWarning={displayNLWarning} setDisplayWarning={setDisplayNLWarning} />
    </>
  );
};

export default App;
