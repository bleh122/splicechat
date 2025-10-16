import './App.css';
import ChatPage from './ChatPage/ChatPage';
import { StateManager } from './ChatPage/StateManager';
import { useRef } from 'react';

function App() {
  const stateManager = useRef(new StateManager());

  return (
    <>
      <ChatPage stateManager={stateManager.current}/>
    </>
  );
}

export default App;
