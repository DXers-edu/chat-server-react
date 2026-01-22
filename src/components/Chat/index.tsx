import { useEffect, useRef, useState } from "react";
import type { UiMessage, UiRoom } from "../../hooks/useChat";
import MessageItem from "./MessageItem";

type Props = {
  room: UiRoom | null;
  messages: UiMessage[];
  typing?: { isTyping: boolean; name: string };
  hasNext: boolean;
  onLoadMore: () => void;

  onSend: (content: string) => void;
  onTyping: (isTyping: boolean) => void;
  onLogout: () => void;
};

export default function Chat({
  room,
  messages,
  typing,
  hasNext,
  onLoadMore,
  onSend,
  onTyping,
  onLogout,
}: Props) {
  const [draft, setDraft] = useState("");
  const typingTimeout = useRef<number | null>(null);

  function fireTyping(isTyping: boolean) {
    onTyping(isTyping);
    if (typingTimeout.current) window.clearTimeout(typingTimeout.current);
    if (isTyping) {
      typingTimeout.current = window.setTimeout(() => onTyping(false), 700);
    }
  }

  function submit() {
    const text = draft.trim();
    if (!text) return;
    onSend(text);
    setDraft("");
    onTyping(false);
  }

  useEffect(() => {
    setDraft("");
    onTyping(false);
  }, [room?.id]);

  return (
    <main className="main">
      <header className="topbar">
        <div className="status-dot" aria-hidden="true" />
        <div className="chat-title">
          <h1>{room?.name ?? "채팅방 선택"}</h1>
          <p>가입 코드 : {room?.joinCode}</p>
        </div>

        <div className="actions">
          <button className="btn" type="button" onClick={onLogout}>
            로그아웃
          </button>
        </div>
      </header>

      <section className="messages" aria-label="메시지 목록">
        {hasNext ? (
          <button className="btn mini" type="button" onClick={onLoadMore}>
            이전 메시지 더 보기
          </button>
        ) : null}

        {messages.map((m) => (
          <MessageItem key={m.id} message={m} />
        ))}

        {typing?.isTyping ? (
          <div className="typing-line">{typing.name} 님이 입력 중...</div>
        ) : null}
      </section>

      <footer className="composer" aria-label="메시지 입력 영역">
        <div className="left">
          <button className="chip-btn" type="button" title="첨부 (UI만)">
            📎 첨부
          </button>
        </div>

        <div className="input">
          <textarea
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              fireTyping(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              } else {
                fireTyping(true);
              }
            }}
            placeholder="메시지를 입력하세요... (Enter 전송 / Shift+Enter 줄바꿈)"
          />
        </div>

        <div className="right">
          <button className="chip-btn send" type="button" onClick={submit}>
            전송
          </button>
        </div>
      </footer>
    </main>
  );
}
