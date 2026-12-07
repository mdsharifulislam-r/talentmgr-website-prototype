"use client";

/**
 * Community chat transport.
 *
 * In mock mode this is an in-memory event bus that also simulates other
 * people typing. With NEXT_PUBLIC_USE_MOCK=false it connects to the
 * Socket.IO server at NEXT_PUBLIC_SOCKET_URL. Expected server events:
 *   client -> server: "room:join" {roomId}, "room:leave" {roomId}, "message:send" {roomId, body}
 *   server -> client: "message:new" ChatMessage, "room:presence" {roomId, online}
 */
import { io, type Socket } from "socket.io-client";
import { tokenStore, USE_MOCK } from "@/lib/api/client";
import type { ChatMessage, User } from "@/types";
import * as db from "@/data/mock";

type Handler = (msg: ChatMessage) => void;

export interface ChatTransport {
  join(roomId: string): void;
  leave(roomId: string): void;
  send(roomId: string, body: string, user: User): void;
  onMessage(h: Handler): () => void;
  disconnect(): void;
}

function createMockTransport(): ChatTransport {
  const handlers = new Set<Handler>();
  let timer: ReturnType<typeof setInterval> | null = null;
  const lines = [
    "Just added this to my playlist 🎧",
    "Who else is waiting for the Friday drop?",
    "This room is always the best part of my day lol",
    "Emerging section is going crazy this week",
    "Need more collabs like Two Worlds fr",
  ];
  const emit = (m: ChatMessage) => handlers.forEach((h) => h(m));
  return {
    join(roomId) {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        const u = db.users[Math.floor(Math.random() * 4) + 1];
        emit({
          id: `live-${Date.now()}`,
          roomId,
          userId: u.id,
          userName: u.name,
          userAvatar: u.avatar,
          userRole: u.role,
          body: lines[Math.floor(Math.random() * lines.length)],
          createdAt: new Date().toISOString(),
        });
      }, 15000);
    },
    leave() {
      if (timer) clearInterval(timer);
    },
    send(roomId, body, user) {
      setTimeout(
        () =>
          emit({
            id: `me-${Date.now()}`,
            roomId,
            userId: user.id,
            userName: user.name,
            userAvatar: user.avatar,
            userRole: user.role,
            body,
            createdAt: new Date().toISOString(),
          }),
        120,
      );
    },
    onMessage(h) {
      handlers.add(h);
      return () => handlers.delete(h);
    },
    disconnect() {
      if (timer) clearInterval(timer);
      handlers.clear();
    },
  };
}

function createSocketTransport(): ChatTransport {
  const socket: Socket = io(process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:5000", {
    auth: { token: tokenStore.get() },
    transports: ["websocket"],
  });
  return {
    join: (roomId) => socket.emit("room:join", { roomId }),
    leave: (roomId) => socket.emit("room:leave", { roomId }),
    send: (roomId, body) => socket.emit("message:send", { roomId, body }),
    onMessage(h) {
      socket.on("message:new", h);
      return () => socket.off("message:new", h);
    },
    disconnect: () => socket.disconnect(),
  };
}

export function createChatTransport(): ChatTransport {
  return USE_MOCK ? createMockTransport() : createSocketTransport();
}
