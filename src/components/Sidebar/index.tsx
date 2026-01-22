import type { UiRoom } from "../../hooks/useChat";

type Props = {
  rooms: UiRoom[];
  activeRoomId: string;
  onSelectRoom: (id: string) => void;
  onCreateRoom?: () => void;
  onJoinRoom?: () => void;
};

export default function Sidebar({ rooms, activeRoomId, onSelectRoom, onCreateRoom, onJoinRoom }: Props) {
  return (
    <aside className="sidebar">
      <div className="side-top">
        <div className="brand">
          <div className="logo">C</div>
          <div className="brand-text">
            <p className="title">Chat Demo</p>
            <p className="sub">REST + Socket.IO</p>
          </div>
        </div>

        <div className="side-actions">
          <button className="icon-btn" title="방 참여(초대 코드)" type="button" onClick={onJoinRoom}>
            🔗
          </button>
          <button className="icon-btn" title="새 채팅방" type="button" onClick={onCreateRoom}>
            ＋
          </button>
          <button className="icon-btn" title="설정" type="button">
            ⚙
          </button>
        </div>
      </div>

      <div className="search">
        <input type="text" placeholder="대화방 검색 (UI만)" />
      </div>

      <div className="rooms">
        {rooms.map((room) => {
          const active = room.id === activeRoomId;
          return (
            <div
              key={room.id}
              className={`room ${active ? "active" : ""}`}
              onClick={() => onSelectRoom(room.id)}
              role="button"
              tabIndex={0}
            >
              <div className="avatar">{room.avatarText}</div>

              <div className="room-meta">
                <p className="name">{room.name}</p>
                <p className="preview">{room.preview}</p>
                <div className="time">{room.time}</div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
