import { styled } from '@mui/material/styles';

const ChatPageContainer = styled('div')({
  color: 'black',
  height: '100%',
  width: '100%',

  display: 'flex',
  flex: '1',
  flexDirection: 'row',
  alignItems: 'center'
});

const ChatNavigationPanel = styled('div')({
  flex: 1,
  height: '100vh',
  backgroundColor: 'lightblue'
});

const ChatContainer = styled('div')({
  flex: 3,
  height: '100vh',
  backgroundColor: 'lightcoral'
});

const ChatPage = () => {


  return <ChatPageContainer>
    <ChatNavigationPanel></ChatNavigationPanel>
    <ChatContainer></ChatContainer>
  </ChatPageContainer>;
};

export default ChatPage;