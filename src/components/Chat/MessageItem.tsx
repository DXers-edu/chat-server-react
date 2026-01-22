import type { UiMessage } from "../../hooks/useChat";

export default function MessageItem({ message }: { message: UiMessage }) {
  const isMe = message.role === "me";

  return (
    <div className={`msg-row ${isMe ? "me" : ""}`}>
      {!isMe ? <div className="avatar avatar-sm">{message.name.slice(0, 2).toUpperCase()}</div> : null}

      <div className="bubble-wrap">
        <div className="meta">
          <span className="name">{message.name}</span>
          <span>{message.time}</span>
        </div>

        <div className="bubble">{message.text}</div>
      </div>
    </div>
  );
}
