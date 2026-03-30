import { Routes, Route } from "react-router-dom";
import RegistrationForm from "./components/auth/signUp";
import LoginForm from "./components/auth/signIn";
import ChatPage from "./components/chatPage/chatPage";
import { ChatProvider } from "./context/chatContext";

function App() {
  return (
    <ChatProvider>
      <Routes>
        <Route path="/" element={<RegistrationForm />} />
        <Route path="/login" element={<LoginForm />} />

        {/*  MAIN CHAT */}
        <Route path="/chatBox" element={<ChatPage />} />

        {/*   ROUTING */}
        <Route path="/channel/:slug" element={<ChatPage />} />
      </Routes>
    </ChatProvider>
  );
}

export default App;
