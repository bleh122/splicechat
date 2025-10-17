import './App.css';
import ChatPage from './ChatPage/ChatPage';
import { StateManager } from './ChatPage/StateManager';
import { useRef } from 'react';

function App() {
  const stateManager = useRef(new StateManager());

  const prevSessionChatHistory = window.localStorage.getItem('history');
  if (prevSessionChatHistory) {
    stateManager.current.getChatContext().createChatFromJSON(JSON.parse(prevSessionChatHistory));
  }

  return (
    <>
      <ChatPage stateManager={stateManager.current}/>
    </>
  );
}

export default App;
