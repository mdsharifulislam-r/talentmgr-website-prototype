"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, BriefcaseBusiness, CalendarDays, Crown, Flag, Hash, Lock, Send, Users } from "lucide-react";
import { communityService, catalogService } from "@/services";
import { createChatTransport, type ChatTransport } from "@/lib/socket";
import { useAsync } from "@/hooks/use-async";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { ButtonLink } from "@/components/ui/button";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { cn, compact, formatDate } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import type { ChatMessage, Role } from "@/types";

const roleTag: Partial<Record<Role, { label: string; className: string }>> = {
  emerging_artist: { label: "Artist", className: "bg-mint-400/15 text-mint-400" },
  major_artist: { label: "Major", className: "bg-gold-400/15 text-gold-400" },
  admin: { label: "Mod", className: "bg-violet-500/20 text-violet-300" },
  premium: { label: "Premium", className: "bg-coral-500/15 text-coral-300" },
};

const NO_MESSAGES: ChatMessage[] = [];

// Rooms whose "be mindful" notice was acknowledged this browser session.
const ACK_KEY = "uc_room_notice_ack";
const ackListeners = new Set<() => void>();
const readAcks = () => sessionStorage.getItem(ACK_KEY) ?? "";
const subscribeAcks = (cb: () => void) => {
  ackListeners.add(cb);
  return () => ackListeners.delete(cb);
};
function acknowledgeRoom(id: string) {
  const ids = new Set(readAcks().split(",").filter(Boolean)).add(id);
  sessionStorage.setItem(ACK_KEY, [...ids].join(","));
  ackListeners.forEach((l) => l());
}

const fmtTime = (iso: string) => new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(iso));

export default function CommunityPage() {
  const { user, isPremium } = useAuth();
  const toast = useToast();
  const { data: rooms } = useAsync(() => communityService.getRooms(), []);
  const { data: upcoming } = useAsync(() => catalogService.getReleases({ sort: "new", limit: 4 }), []);
  const [roomId, setRoomId] = useState("room-1");
  // Messages are stored with the room they belong to; switching rooms shows a
  // loading state until that room's history arrives.
  const [feed, setFeed] = useState<{ roomId: string | null; list: ChatMessage[] }>({ roomId: null, list: [] });
  const [draft, setDraft] = useState("");
  const transport = useRef<ChatTransport | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const room = useMemo(() => rooms?.find((r) => r.id === roomId), [rooms, roomId]);
  const locked = !!room?.premiumOnly && !isPremium;
  const acks = useSyncExternalStore(subscribeAcks, readAcks, () => "");
  const entered = acks.split(",").includes(roomId);
  const messages = !locked && feed.roomId === roomId ? feed.list : NO_MESSAGES;
  const loading = !locked && feed.roomId !== roomId;

  // Connect once
  useEffect(() => {
    transport.current = createChatTransport();
    const off = transport.current.onMessage((m) =>
      setFeed((f) => (m.roomId !== f.roomId || f.list.some((x) => x.id === m.id) ? f : { ...f, list: [...f.list, m] })),
    );
    return () => {
      off();
      transport.current?.disconnect();
    };
  }, []);

  // Switch rooms
  useEffect(() => {
    if (locked) return;
    let active = true;
    communityService.getMessages(roomId).then((list) => active && setFeed({ roomId, list }));
    transport.current?.join(roomId);
    return () => {
      active = false;
      transport.current?.leave(roomId);
    };
  }, [roomId, locked]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body || !user) return;
    transport.current?.send(roomId, body, user);
    setDraft("");
  }

  async function report(m: ChatMessage) {
    await communityService.reportMessage(m.id, "Reported from chat");
    toast("Message reported to moderators", "info");
  }

  return (
    <div className="pt-8">
      <h1 className="font-display text-4xl md:text-5xl">
        <span className="font-black">Talk</span> <span className="font-extralight italic">the drop</span>
      </h1>
      <p className="mt-2 text-sm text-mist">Talk about upcoming releases with listeners and artists, in real time.</p>

      <div className="mt-8 grid gap-5 lg:grid-cols-[16rem_1fr_17rem]">
        {/* rooms */}
        <aside className="rounded-3xl border border-white/8 bg-ink-850/60 p-3">
          <p className="px-3 pt-2 pb-3 text-[10px] font-semibold tracking-[0.25em] text-mist uppercase">Rooms</p>
          <div className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {rooms?.map((r) => (
              <button
                key={r.id}
                onClick={() => setRoomId(r.id)}
                className={cn("flex shrink-0 items-center gap-3 rounded-2xl p-2 text-left transition lg:w-full", r.id === roomId ? "bg-white/8" : "hover:bg-white/5")}
              >
                <span className="relative size-10 shrink-0 overflow-hidden rounded-xl">
                  <Image src={r.cover} alt="" fill sizes="40px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 truncate text-sm font-medium">
                    {r.name}
                    {r.premiumOnly && <Crown className="size-3 shrink-0 text-gold-400" />}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-mist">
                    <Users className="size-3" /> {compact(r.members)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </aside>

        {/* chat */}
        <section className="flex h-[38rem] flex-col overflow-hidden rounded-3xl border border-white/8 bg-ink-850/60">
          <header className="flex items-center gap-3 border-b border-white/5 px-5 py-4">
            <Hash className="size-5 text-coral-300" />
            <div className="min-w-0">
              <p className="font-semibold">{room?.name ?? "â€¦"}</p>
              <p className="truncate text-xs text-mist">{room?.topic}</p>
            </div>
            <span className="ml-auto flex items-center gap-1.5 text-xs text-mint-400">
              <span className="size-2 animate-pulse rounded-full bg-mint-400" /> Live
            </span>
          </header>

          {locked ? (
            <div className="grid flex-1 place-items-center p-6 text-center">
              <div>
                <Lock className="mx-auto size-8 text-gold-400" />
                <p className="mt-4 font-display text-xl font-semibold">Premium room</p>
                <p className="mt-1 text-sm text-mist">Listening parties for major drops are open to Premium members.</p>
                <ButtonLink href="/premium" className="mt-5" size="sm">Unlock Premium</ButtonLink>
              </div>
            </div>
          ) : !entered ? (
            <div className="grid flex-1 place-items-center p-6">
              <div className="enter max-w-md text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gold-400/10 ring-1 ring-gold-400/30">
                  <BriefcaseBusiness className="size-6 text-gold-400" />
                </span>
                <p className="mt-5 font-display text-2xl font-bold">{siteConfig.roomNotice.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-mist">{siteConfig.roomNotice.body}</p>
                <button
                  onClick={() => acknowledgeRoom(roomId)}
                  className="shine mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-brand-gradient px-6 text-sm font-medium text-ink-950 transition hover:brightness-110"
                >
                  I understand, enter #{room?.name ?? "room"} <ArrowRight className="size-4" />
                </button>
              </div>
            </div>
          ) : (
            <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {loading ? (
                <RowsSkeleton rows={6} />
              ) : (
                messages.map((m) => {
                  const mine = m.userId === user?.id;
                  const tag = roleTag[m.userRole];
                  return (
                    <div key={m.id} className={cn("group flex gap-3", mine && "flex-row-reverse")}>
                      <span className="relative size-9 shrink-0 overflow-hidden rounded-full">
                        <Image src={m.userAvatar} alt="" fill sizes="36px" className="object-cover" />
                      </span>
                      <div className={cn("max-w-[75%]", mine && "text-right")}>
                        <p className={cn("flex items-center gap-2 text-xs", mine && "justify-end")}>
                          <span className="font-medium">{mine ? "You" : m.userName}</span>
                          {tag && <span className={cn("rounded-full px-1.5 py-px text-[9px] font-semibold uppercase", tag.className)}>{tag.label}</span>}
                          <span className="text-mist">{fmtTime(m.createdAt)}</span>
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <p className={cn("rounded-2xl px-4 py-2.5 text-sm", mine ? "ml-auto rounded-tr-sm bg-coral-500 text-ink-950" : "rounded-tl-sm bg-white/[0.06]")}>{m.body}</p>
                          {!mine && user && (
                            <button onClick={() => report(m)} className="text-mist opacity-0 transition group-hover:opacity-100 hover:text-coral-300" aria-label="Report message">
                              <Flag className="size-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {!locked && entered && (
            <p className="flex items-center gap-2 border-t border-white/5 bg-gold-400/[0.06] px-5 py-2 text-[11px] text-gold-400/90">
              <BriefcaseBusiness className="size-3.5 shrink-0" /> Label executives and tastemakers could be present. Please be mindful.
            </p>
          )}
          {!locked &&
            entered &&
            (user ? (
              <form onSubmit={send} className="flex items-center gap-2 border-t border-white/5 p-3">
                <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} placeholder={`Message #${room?.name ?? ""}`} className="field flex-1 rounded-full" />
                <button type="submit" disabled={!draft.trim()} className="grid size-10 place-items-center rounded-full bg-coral-500 text-ink-950 transition hover:brightness-110 disabled:opacity-40" aria-label="Send">
                  <Send className="size-4" />
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-between gap-3 border-t border-white/5 p-4 text-sm text-mist">
                Log in to join the conversation.
                <ButtonLink href="/login?next=/community" size="sm" variant="secondary">Log in</ButtonLink>
              </div>
            ))}
        </section>

        {/* upcoming */}
        <aside className="space-y-5">
          <div className="rounded-3xl border border-white/8 bg-ink-850/60 p-5">
            <p className="mb-4 flex items-center gap-2 text-sm font-semibold">
              <CalendarDays className="size-4 text-coral-300" /> Latest & upcoming
            </p>
            <ul className="space-y-3">
              {upcoming?.map((r) => (
                <li key={r.id}>
                  <Link href={`/releases/${r.id}`} className="flex items-center gap-3 rounded-xl p-1 transition hover:bg-white/5">
                    <span className="relative size-11 shrink-0 overflow-hidden rounded-lg">
                      <Image src={r.artwork} alt="" fill sizes="44px" className="object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm">{r.title}</span>
                      <span className="block text-[11px] text-mist">{formatDate(r.releasedAt, { month: "short", day: "numeric" })}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-white/8 p-5 text-xs text-mist">
            <p className="mb-2 text-sm font-semibold text-cream">Room rules</p>
            Label executives and tastemakers could be present, so keep it professional. Be respectful. No piracy links or leaks of unreleased music. Report anything that breaks the rules  moderators review every report.
          </div>
        </aside>
      </div>
    </div>
  );
}
