/** Community rooms. Real-time delivery is handled by src/lib/socket.ts. */
import { api, mock, USE_MOCK } from "@/lib/api/client";
import * as db from "@/data/mock";
import type { ChatMessage, ChatRoom } from "@/types";

export const communityService = {
  getRooms(): Promise<ChatRoom[]> {
    if (!USE_MOCK) return api.get("/community/rooms");
    return mock(db.chatRooms);
  },
  getMessages(roomId: string): Promise<ChatMessage[]> {
    if (!USE_MOCK) return api.get(`/community/rooms/${roomId}/messages`);
    return mock(db.chatMessages.filter((m) => m.roomId === roomId));
  },
  reportMessage(messageId: string, reason: string): Promise<void> {
    if (!USE_MOCK) return api.post(`/community/messages/${messageId}/report`, { reason });
    return mock(undefined);
  },
};
