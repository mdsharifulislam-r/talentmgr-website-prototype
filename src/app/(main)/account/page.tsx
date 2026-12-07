"use client";

import Image from "next/image";
import { useState } from "react";
import { Crown, CreditCard, Receipt, UserRound } from "lucide-react";
import { RequireAuth } from "@/components/auth/require-auth";
import { billingService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { Card, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { DataTable } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, money } from "@/lib/utils";

function AccountContent() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const sub = useAsync(() => billingService.getMySubscription(), []);
  const plans = useAsync(() => billingService.getPlans(), []);
  const payments = useAsync(() => billingService.getPayments(), []);
  const [name, setName] = useState(user!.name);
  const [busy, setBusy] = useState(false);

  const plan = plans.data?.find((p) => p.id === sub.data?.planId);

  async function toggleCancel() {
    if (!sub.data) return;
    setBusy(true);
    const next = sub.data.cancelAtPeriodEnd ? await billingService.resume() : await billingService.cancel();
    sub.setData(next);
    setBusy(false);
    toast(next.cancelAtPeriodEnd ? "Subscription will end at period end" : "Subscription resumed", "info");
  }

  return (
    <div className="pt-10">
      <h1 className="font-display text-5xl">
        <span className="font-black">Account</span> <span className="font-extralight italic">& billing</span>
      </h1>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader title={<span className="flex items-center gap-2"><UserRound className="size-4 text-coral-300" /> Profile</span>} />
          <div className="flex items-center gap-4">
            <span className="relative size-16 overflow-hidden rounded-full">
              <Image src={user!.avatar} alt="" fill sizes="64px" className="object-cover" />
            </span>
            <div>
              <p className="font-medium">{user!.name}</p>
              <p className="text-xs text-mist">{user!.email}</p>
              <p className="mt-1 text-xs text-mist capitalize">{user!.role.replace("_", " ")}</p>
            </div>
          </div>
          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              updateUser({ name });
              toast("Profile updated");
            }}
          >
            <Field label="Display name">
              <input value={name} onChange={(e) => setName(e.target.value)} className="field" />
            </Field>
            <Button type="submit" size="sm" variant="outline">Save</Button>
          </form>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title={<span className="flex items-center gap-2"><Crown className="size-4 text-gold-400" /> Subscription</span>} />
          {sub.loading || plans.loading ? (
            <Skeleton className="h-32" />
          ) : user!.isPremium && sub.data && plan ? (
            <div className="flex flex-col gap-6 rounded-2xl bg-gradient-to-r from-coral-500/15 to-violet-500/10 p-6 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <p className="font-display text-2xl font-bold">{plan.name}</p>
                  <StatusBadge status={sub.data.cancelAtPeriodEnd ? "canceled" : sub.data.status} />
                </div>
                <p className="mt-1 text-sm text-mist">
                  {money(plan.price)} / {plan.interval} · {sub.data.cancelAtPeriodEnd ? "Ends" : "Renews"} {formatDate(sub.data.currentPeriodEnd)}
                </p>
                <p className="mt-1 text-xs text-mist">Member since {formatDate(sub.data.startedAt)}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm"><CreditCard className="size-4" /> Payment method</Button>
                <Button variant={sub.data.cancelAtPeriodEnd ? "primary" : "danger"} size="sm" loading={busy} onClick={toggleCancel}>
                  {sub.data.cancelAtPeriodEnd ? "Resume" : "Cancel plan"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-2xl border border-white/8 p-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-display text-2xl font-bold">Free listener</p>
                <p className="text-sm text-mist">Upgrade to stream major artists and special collaborations.</p>
              </div>
              <ButtonLink href="/premium"><Crown className="size-4" /> Go Premium</ButtonLink>
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader title={<span className="flex items-center gap-2"><Receipt className="size-4 text-violet-300" /> Payment history</span>} />
        <DataTable
          rows={payments.data ?? []}
          rowKey={(p) => p.id}
          empty={payments.loading ? "Loading…" : "No payments yet."}
          columns={[
            { key: "date", header: "Date", cell: (p) => formatDate(p.createdAt) },
            { key: "desc", header: "Description", cell: (p) => p.description },
            { key: "method", header: "Method", cell: (p) => <span className="text-mist">{p.method}</span> },
            { key: "status", header: "Status", cell: (p) => <StatusBadge status={p.status} /> },
            { key: "amount", header: "Amount", className: "text-right", cell: (p) => <span className="font-medium">{money(p.amount)}</span> },
          ]}
        />
      </Card>
    </div>
  );
}

export default function AccountPage() {
  return (
    <RequireAuth>
      <AccountContent />
    </RequireAuth>
  );
}
