"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bell, CreditCard, Disc3, Handshake, MessagesSquare, Sparkles } from "lucide-react";
import { libraryService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { cn, timeAgo } from "@/lib/utils";
import type { Notification } from "@/types";

const icons: Record<Notification["kind"], typeof Bell> = {
  release: Disc3,
  collab: Handshake,
  system: Sparkles,
  community: MessagesSquare,
  payment: CreditCard,
};

export function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data, setData } = useAsync(() => libraryService.getNotifications(), []);
  const unread = data?.filter((n) => !n.read).length ?? 0;

  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  function markAll() {
    setData((d) => d?.map((n) => ({ ...n, read: true })));
    libraryService.markNotificationsRead();
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative rounded-full p-2.5 text-mist transition hover:bg-white/5 hover:text-cream" aria-label={`Notifications (${unread} unread)`}>
        <Bell className="size-[18px]" />
        {unread > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-coral-500 ring-2 ring-ink-900" />}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-white/10 bg-ink-850 shadow-2xl">
          <div className="flex items-center justify-between px-4 py-3">
            <p className="font-display font-semibold">Notifications</p>
            {unread > 0 && (
              <button onClick={markAll} className="text-xs text-coral-300 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <ul className="max-h-96 overflow-y-auto">
            {data?.map((n) => {
              const Icon = icons[n.kind];
              return (
                <li key={n.id}>
                  <Link href={n.href ?? "#"} onClick={() => setOpen(false)} className={cn("flex gap-3 px-4 py-3 transition hover:bg-white/5", !n.read && "bg-coral-500/[0.04]")}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/5">
                      <Icon className="size-4 text-coral-300" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{n.title}</span>
                      <span className="block truncate text-xs text-mist">{n.body}</span>
                    </span>
                    <span className="shrink-0 text-[10px] text-mist">{timeAgo(n.createdAt)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
