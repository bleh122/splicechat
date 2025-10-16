import { useRef } from 'react';
import './App.css';
import ChatPage from './ChatPage/ChatPage';
import { StateManager } from './ChatPage/StateManager';

function App() {
  const stateManager = useRef(new StateManager());

  return (
    <>
      <ChatPage stateManager={stateManager.current}/>
    </>
  );
}

export default App;
