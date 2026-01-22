export type Room = {
  id: string;
  avatarText: string;
  name: string;
  badge?: string;
  preview: string;
  time: string;
};

export type Message = {
  id: string;
  role: "me" | "assistant";
  name: string;
  pill?: string;
  time: string;
  text: string;
  typing?: boolean;
};

export const roomsMock: Room[] = [
  {
    id: "room-1",
    avatarText: "AI",
    name: "강의 실습방",
    badge: "LIVE",
    preview: "UI만 구현된 채팅 화면입니다. 기능은 연결하지 않았어요.",
    time: "방금 전",
  },
  {
    id: "room-2",
    avatarText: "DX",
    name: "팀 채팅",
    preview: "내일 일정 공유할게요.",
    time: "2시간 전",
  },
  {
    id: "room-3",
    avatarText: "CS",
    name: "고객 문의",
    preview: "환불 규정 안내 부탁드립니다.",
    time: "어제",
  },
  {
    id: "room-4",
    avatarText: "PJ",
    name: "프로젝트 Q&A",
    preview: "API 명세서 초안 공유드립니다.",
    time: "3일 전",
  },
];

export const messagesByRoomMock: Record<string, Message[]> = {
  "room-1": [
    {
      id: "m1",
      role: "assistant",
      name: "Assistant",
      pill: "안내",
      time: "10:12",
      text:
        "안녕하세요! 이 화면은 강의용 채팅 UI 템플릿입니다.\n기능은 아직 연결하지 않았고, 레이아웃과 스타일만 포함되어 있어요.",
    },
    {
      id: "m2",
      role: "me",
      name: "나",
      pill: "수강생",
      time: "10:13",
      text:
        "오케이! 여기서 다음 단계로\nAPI 붙이거나 소켓 붙이는 실습을 하면 되겠네.",
    },
    {
      id: "m3",
      role: "assistant",
      name: "Assistant",
      pill: "팁",
      time: "10:14",
      text:
        "좋아요. 강의에서는 보통\n1) 화면(UI) → 2) REST로 메시지 저장/조회 → 3) WebSocket으로 실시간 전송\n순서로 확장하면 이해가 빠릅니다.",
    },
    {
      id: "m4",
      role: "assistant",
      name: "Assistant",
      pill: "입력 중",
      time: "10:14",
      text: "",
      typing: true,
    },
  ],
  "room-2": [
    {
      id: "m1",
      role: "assistant",
      name: "동료",
      time: "09:01",
      text: "내일 오전 회의 시간 다시 잡을까?",
    },
  ],
};
