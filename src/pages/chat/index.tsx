import Sidebar from "../../components/Sidebar";
import Chat from "../../components/Chat";
import { useChat } from "../../hooks/useChat";

export default function ChatPage() {
  const chat = useChat();

  return (
    <div className="app">
      <Sidebar
        rooms={chat.rooms}
        activeRoomId={chat.activeRoomId ?? ""}
        onSelectRoom={chat.setActiveRoomId}
        onCreateRoom={chat.createRoomFromPrompt}
        onJoinRoom={chat.joinRoomByCodeFromPrompt}
      />
      <Chat
        room={chat.activeRoom}
        messages={chat.messages}
        typing={chat.typing}
        hasNext={!!chat.paging?.hasNext}
        onLoadMore={() => chat.activeRoomId && chat.loadMore(chat.activeRoomId)}
        onSend={(content) => chat.activeRoomId && chat.sendMessage(chat.activeRoomId, content)}
        onTyping={(isTyping) => chat.activeRoomId && chat.emitTyping(chat.activeRoomId, isTyping)}
        onLogout={chat.logout}
      />
    </div>
  );
}
