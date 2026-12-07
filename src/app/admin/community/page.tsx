"use client";

import Image from "next/image";
import { Crown, MessageSquareOff, ShieldCheck, Trash2, Users } from "lucide-react";
import { adminService, communityService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { AdminOnly } from "@/components/admin/admin-only";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { compact, labelize, timeAgo } from "@/lib/utils";

export default function AdminCommunityPage() {
  return (
    <AdminOnly>
      <CommunityInner />
    </AdminOnly>
  );
}

function CommunityInner() {
  const toast = useToast();
  const flagged = useAsync(() => adminService.getFlaggedMessages(), []);
  const rooms = useAsync(() => communityService.getRooms(), []);

  async function del(id: string) {
    await adminService.deleteMessage(id);
    flagged.setData((d) => d?.filter((m) => m.id !== id));
    toast("Message deleted");
  }
  function dismiss(id: string) {
    flagged.setData((d) => d?.filter((m) => m.id !== id));
    toast("Report dismissed", "info");
  }

  return (
    <>
      <PageHeader title="Community" light="moderation" description="Review reported messages and manage discussion rooms." />
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Card>
          <CardHeader title="Reported messages" description="Flagged by listeners or automated filters" />
          {flagged.loading ? (
            <RowsSkeleton rows={4} />
          ) : !flagged.data?.length ? (
            <EmptyState icon={ShieldCheck} title="All clear" description="No reported messages right now." />
          ) : (
            <ul className="space-y-3">
              {flagged.data.map((m) => (
                <li key={m.id} className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
                  <div className="flex items-center gap-3">
                    <span className="relative size-8 overflow-hidden rounded-full">
                      <Image src={m.userAvatar} alt="" fill sizes="32px" className="object-cover" />
                    </span>
                    <span className="text-sm font-medium">{m.userName}</span>
                    <Badge>{labelize(m.userRole)}</Badge>
                    <span className="ml-auto text-xs text-mist">{timeAgo(m.createdAt)}</span>
                  </div>
                  <p className="mt-3 text-sm text-cream/90">{m.body}</p>
                  <p className="mt-1 text-xs text-mist">in {rooms.data?.find((r) => r.id === m.roomId)?.name ?? m.roomId}</p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="danger" onClick={() => del(m.id)}><Trash2 className="size-3.5" /> Delete</Button>
                    <Button size="sm" variant="ghost" onClick={() => dismiss(m.id)}><MessageSquareOff className="size-3.5" /> Dismiss report</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="h-fit">
          <CardHeader title="Rooms" />
          {rooms.loading ? (
            <RowsSkeleton rows={5} />
          ) : (
            <ul className="space-y-3">
              {rooms.data?.map((r) => (
                <li key={r.id} className="flex items-center gap-3">
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-xl">
                    <Image src={r.cover} alt="" fill sizes="40px" className="object-cover" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                      {r.name} {r.premiumOnly && <Crown className="size-3.5 text-gold-400" />}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-mist"><Users className="size-3" /> {compact(r.members)}</p>
                  </div>
                  <Toggle
                    checked={r.premiumOnly}
                    onChange={(v) => {
                      rooms.setData((d) => d?.map((x) => (x.id === r.id ? { ...x, premiumOnly: v } : x)));
                      toast(`${r.name} is now ${v ? "Premium-only" : "public"}`, "info");
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-mist">Toggle on to restrict a room to Premium subscribers.</p>
        </Card>
      </div>
    </>
  );
}
