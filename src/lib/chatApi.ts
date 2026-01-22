import { api } from "./api";

export type SignInRes = {
  accessToken: string;
  user: { userId: string; email: string; name: string };
};

export type RoomDoc = {
  _id: string;
  title: string;
  members: { userId: string; role: "owner" | "member"; joinedAt: string }[];
  lastMessagePreview?: string | null;
  lastMessageAt?: string | null;
  updatedAt?: string;
  createdAt?: string;
  joinCode: string;
};

export type MessageListRes = {
  items: {
    id: string;
    roomId: string;
    senderId: string;
    content: string;
    createdAt: string;
  }[];
  nextCursor: string | null;
  hasNext: boolean;
};

export async function signUp(body: { name: string; email: string; password: string }) {
  return api<SignInRes>(`/auth/signup`, { method: "POST", body: JSON.stringify(body), auth: false });
}

export async function signIn(body: { email: string; password: string }) {
  return api<SignInRes>(`/auth/signin`, { method: "POST", body: JSON.stringify(body), auth: false });
}

export async function getRooms() {
  return api<RoomDoc[]>(`/rooms`, { method: "GET" });
}


export async function createRoom(body: { title: string; memberIds?: string[] }) {
  return api<RoomDoc>(`/rooms`, { method: "POST", body: JSON.stringify(body) });
}

export async function joinRoomByCode(body: { joinCode: string }) {
  return api<RoomDoc>(`/rooms/join`, { method: "POST", body: JSON.stringify(body) });
}

export async function getMessages(roomId: string, params?: { cursor?: string; limit?: number }) {
  const qs = new URLSearchParams();
  if (params?.cursor) qs.set("cursor", params.cursor);
  if (params?.limit) qs.set("limit", String(params.limit));
  const q = qs.toString();
  return api<MessageListRes>(`/rooms/${roomId}/messages${q ? `?${q}` : ""}`, { method: "GET", auth: true });
}
