import { useEffect, useMemo, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { clearAuth, getAuth } from "../lib/auth";
import { createSocket } from "../lib/socket";
import { createRoom, getMessages, getRooms, joinRoomByCode  } from "../lib/chatApi";

export type UiRoom = {
  id: string;
  avatarText: string;
  name: string;
  preview: string;
  time: string;
  joinCode: string;
};

export type UiMessage = {
  id: string;
  roomId: string;
  role: "me" | "assistant";
  name: string;
  time: string;
  text: string;
};

function formatRelative(d?: string | null) {
  if (!d) return "";
  const t = new Date(d).getTime();
  const diff = Date.now() - t;
  const m = Math.floor(diff / 60000);
  if (m <= 0) return "방금 전";
  if (m < 60) return `${m}분 전`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}시간 전`;
  const day = Math.floor(h / 24);
  return `${day}일 전`;
}

export function useChat() {
  const auth = getAuth();
  const me = auth?.user;

  const socketRef = useRef<Socket | null>(null);

  const [rooms, setRooms] = useState<UiRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, UiMessage[]>>({});
  const [pagingByRoom, setPagingByRoom] = useState<
    Record<string, { nextCursor: string | null; hasNext: boolean }>
  >({});

  const [typingByRoom, setTypingByRoom] = useState<Record<string, { isTyping: boolean; name: string }>>(
    {},
  );

  const activeRoom = useMemo(
    () => rooms.find((r) => r.id === activeRoomId) ?? null,
    [rooms, activeRoomId],
  );

  async function reloadRooms() {
    const list = await getRooms();
    const mapped: UiRoom[] = list.map((r) => ({
      id: r._id,
      avatarText: (r.title?.[0] ?? "R").toUpperCase(),
      name: r.title,
      preview: r.lastMessagePreview ?? "대화를 시작해보세요.",
      time: formatRelative(r.lastMessageAt ?? r.updatedAt ?? r.createdAt),
      joinCode: r.joinCode
    }));
    setRooms(mapped);
    if (!activeRoomId && mapped[0]) setActiveRoomId(mapped[0].id);
  }

  async function loadMessages(roomId: string, cursor?: string) {
    const res = await getMessages(roomId, { limit: 20, cursor });
    const itemsAsc = [...res.items].reverse();

    const uiItems: UiMessage[] = itemsAsc.map((m) => ({
      id: m.id,
      roomId: m.roomId,
      role: m.senderId === me?.userId ? "me" : "assistant",
      name: m.senderId === me?.userId ? (me?.name ?? "나") : "상대",
      time: new Date(m.createdAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
      text: m.content,
    }));

    setMessagesByRoom((prev) => {
      const prevList = prev[roomId] ?? [];
      const nextList = cursor ? [...uiItems, ...prevList] : uiItems;
      return { ...prev, [roomId]: nextList };
    });

    setPagingByRoom((prev) => ({
      ...prev,
      [roomId]: { nextCursor: res.nextCursor, hasNext: res.hasNext },
    }));
  }

  async function loadMore(roomId: string) {
    const pg = pagingByRoom[roomId];
    if (!pg?.hasNext || !pg.nextCursor) return;
    await loadMessages(roomId, pg.nextCursor);
  }

  async function createRoomFromPrompt() {
    const title = window.prompt("새 채팅방 이름을 입력하세요");
    if (!title) return;
    await createRoom({ title });
    await reloadRooms();
  }

  async function joinRoomByCodeFromPrompt() {
    const joinCodeRaw = window.prompt("초대 코드를 입력하세요 (joinCode)");
    const joinCode = (joinCodeRaw ?? "").trim();
    if (!joinCode) return;

    const room = await joinRoomByCode({ joinCode });

    await reloadRooms();

    setActiveRoomId(room._id);

    const s = socketRef.current;
    if (s?.connected) {
        s.emit("room:join", room._id, () => {});
    }
    }

  function connectSocket() {
    if (!auth?.accessToken) return;
    const s = createSocket(auth.accessToken);
    socketRef.current = s;

    s.on("connect_error", (err) => console.log("❌ connect_error", err.message, err));

    s.on("message:new", (payload: any) => {
      const roomId = payload.roomId as string;
      const createdAt = payload.createdAt ? new Date(payload.createdAt) : new Date();

      const ui: UiMessage = {
        id: payload.id,
        roomId,
        role: payload.senderId === me?.userId ? "me" : "assistant",
        name: payload.senderId === me?.userId ? (me?.name ?? "나") : (payload.senderName ?? "상대"),
        time: createdAt.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
        text: payload.content,
      };

      setMessagesByRoom((prev) => {
        const list = prev[roomId] ?? [];
        if (list.some((x) => x.id === ui.id)) return prev;
        return { ...prev, [roomId]: [...list, ui] };
      });

      setRooms((prev) =>
        prev.map((r) =>
          r.id === roomId
            ? {
                ...r,
                preview: ui.text.slice(0, 60),
                time: "방금 전",
              }
            : r,
        ),
      );
    });

    s.on("typing", (data: any) => {
      const roomId = data.roomId as string;
      const isTyping = !!data.isTyping;
      const name = data.name ?? "상대";

      if (!roomId) return;

      setTypingByRoom((prev) => ({
        ...prev,
        [roomId]: { isTyping, name },
      }));
    });

    return () => {
      s.removeAllListeners();
      s.disconnect();
      socketRef.current = null;
    };
  }

  async function joinRoom(roomId: string) {
    const s = socketRef.current;
    if (!s) return;

    s.emit("room:join", roomId, () => {});
  }

  async function sendMessage(roomId: string, content: string) {
    const s = socketRef.current;
    if (!s) return;

    s.emit("message:send", { roomId, content }, (res: any) => {
      if (!res?.ok) {
        alert(res?.error ?? "전송 실패");
      }
    });
  }

  function emitTyping(roomId: string, isTyping: boolean) {
    const s = socketRef.current;
    if (!s) return;
    s.emit("typing", { roomId, isTyping });
  }

  function logout() {
    clearAuth();
    window.location.href = "/auth/signin";
  }

  useEffect(() => {
    (async () => {
      await reloadRooms();
    })();

    const disconnect = connectSocket();
    return () => {
      if (typeof disconnect === "function") disconnect();
    };
  }, []);

  useEffect(() => {
    if (!activeRoomId) return;

    joinRoom(activeRoomId);

    if (!messagesByRoom[activeRoomId]) {
      loadMessages(activeRoomId).catch(() => {});
    }
  }, [activeRoomId]);

  return {
    me,
    rooms,
    activeRoomId,
    setActiveRoomId,
    activeRoom,
    messages: activeRoomId ? messagesByRoom[activeRoomId] ?? [] : [],
    paging: activeRoomId ? pagingByRoom[activeRoomId] : undefined,
    typing: activeRoomId ? typingByRoom[activeRoomId] : undefined,

    reloadRooms,
    createRoomFromPrompt,
    joinRoomByCodeFromPrompt,
    loadMore,
    sendMessage,
    emitTyping,
    logout,
  };
}
