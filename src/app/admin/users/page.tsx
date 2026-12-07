"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Crown, Search } from "lucide-react";
import { adminService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { AdminOnly } from "@/components/admin/admin-only";
import { PageHeader } from "@/components/ui/page-header";
import { Chips } from "@/components/ui/tabs";
import { DataTable } from "@/components/ui/table";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { formatDate, labelize } from "@/lib/utils";
import type { User } from "@/types";

const ROLE_FILTERS = ["All", "Listener", "Premium", "Emerging Artist", "Major Artist", "Admin", "Finance"];

export default function AdminUsersPage() {
  return (
    <AdminOnly>
      <UsersInner />
    </AdminOnly>
  );
}

function UsersInner() {
  const toast = useToast();
  const { data, loading, setData } = useAsync(() => adminService.getUsers(), []);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("All");

  const rows = useMemo(() => {
    let list = data ?? [];
    if (role !== "All") list = list.filter((u) => labelize(u.role) === role);
    if (q) list = list.filter((u) => (u.name + u.email).toLowerCase().includes(q.toLowerCase()));
    return list;
  }, [data, q, role]);

  function setStatus(u: User, status: User["status"]) {
    setData((d) => d?.map((x) => (x.id === u.id ? { ...x, status } : x)));
    adminService
      .setUserStatus(u.id, status)
      .then(() => toast(`${u.name} ${status === "suspended" ? "suspended" : "reactivated"}`))
      .catch(() => {
        setData((d) => d?.map((x) => (x.id === u.id ? u : x)));
        toast("Couldn't update user", "error");
      });
  }

  return (
    <>
      <PageHeader title="User" light="management" description="Listeners, subscribers, artists and staff accounts." />
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative md:w-72">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-mist" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className="field pl-10" />
        </div>
        <Chips options={ROLE_FILTERS} value={role} onChange={setRole} />
      </div>
      {loading ? (
        <RowsSkeleton rows={6} />
      ) : (
        <DataTable
          rows={rows}
          rowKey={(u) => u.id}
          columns={[
            {
              key: "user",
              header: "User",
              cell: (u) => (
                <div className="flex items-center gap-3">
                  <span className="relative size-9 shrink-0 overflow-hidden rounded-full">
                    <Image src={u.avatar} alt="" fill sizes="36px" className="object-cover" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{u.name}</p>
                    <p className="truncate text-xs text-mist">{u.email}</p>
                  </div>
                </div>
              ),
            },
            { key: "role", header: "Role", cell: (u) => <Badge tone={u.role.includes("artist") ? "violet" : u.role === "admin" || u.role === "finance" ? "coral" : "neutral"}>{labelize(u.role)}</Badge> },
            { key: "premium", header: "Premium", cell: (u) => (u.isPremium ? <Crown className="size-4 text-gold-400" /> : <span className="text-mist"></span>) },
            { key: "status", header: "Status", cell: (u) => <StatusBadge status={u.status} /> },
            { key: "joined", header: "Joined", cell: (u) => <span className="text-mist">{formatDate(u.joinedAt)}</span> },
            {
              key: "actions",
              header: "",
              className: "text-right",
              cell: (u) =>
                u.role === "admin" ? null : u.status === "active" ? (
                  <Button size="sm" variant="danger" onClick={() => setStatus(u, "suspended")}>Suspend</Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => setStatus(u, "active")}>Reactivate</Button>
                ),
            },
          ]}
        />
      )}
    </>
  );
}
