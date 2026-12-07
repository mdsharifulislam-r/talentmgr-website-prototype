"use client";

import { useState } from "react";
import { Check, Pencil, Plus, Star, Users } from "lucide-react";
import { adminService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/contexts/toast-context";
import { AdminOnly } from "@/components/admin/admin-only";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, Toggle } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, compact, money } from "@/lib/utils";
import type { SubscriptionPlan } from "@/types";

const ACCESS_KEYS = [
  { key: "emerging", label: "Emerging mixtapes" },
  { key: "major", label: "Major artist catalog" },
  { key: "collab", label: "Special collaborations" },
  { key: "rooms", label: "Premium community rooms" },
] as const;
type AccessKey = (typeof ACCESS_KEYS)[number]["key"];

const blankPlan: SubscriptionPlan = { id: "", name: "", price: 0, interval: "month", tagline: "", features: [], active: true, subscribers: 0 };

export default function AdminSubscriptionsPage() {
  return (
    <AdminOnly>
      <SubsInner />
    </AdminOnly>
  );
}

function SubsInner() {
  const toast = useToast();
  const { data, loading, setData } = useAsync(() => adminService.getPlans(), []);
  const [editing, setEditing] = useState<SubscriptionPlan | null>(null);
  const [features, setFeatures] = useState("");
  const [saving, setSaving] = useState(false);
  const [access, setAccess] = useState<Record<string, Record<AccessKey, boolean>>>({
    "plan-free": { emerging: true, major: false, collab: false, rooms: false },
    "plan-premium": { emerging: true, major: true, collab: true, rooms: true },
    "plan-annual": { emerging: true, major: true, collab: true, rooms: true },
  });

  function open(p: SubscriptionPlan) {
    setEditing(p);
    setFeatures(p.features.join("\n"));
  }

  async function save() {
    if (!editing) return;
    setSaving(true);
    const plan = { ...editing, features: features.split("\n").map((f) => f.trim()).filter(Boolean) };
    try {
      const saved = await adminService.savePlan(plan.id ? plan : { ...plan, id: `plan-${Date.now()}` });
      setData((d) => (d?.some((x) => x.id === saved.id) ? d.map((x) => (x.id === saved.id ? saved : x)) : [...(d ?? []), saved]));
      toast(`Plan “${saved.name}” saved`);
      setEditing(null);
    } catch {
      toast("Couldn't save plan", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Subscription"
        light="plans"
        description="Pricing, features and which sections each plan unlocks."
        actions={<Button onClick={() => open(blankPlan)}><Plus className="size-4" /> New plan</Button>}
      />

      {loading ? (
        <div className="grid gap-5 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-72" />)}</div>
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          {data?.map((p) => (
            <Card key={p.id} className={cn("relative flex flex-col", p.highlighted && "border-coral-400/40", !p.active && "opacity-60")}>
              <div className="flex items-start justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {p.highlighted && <Badge tone="coral"><Star className="size-3" /> Featured</Badge>}
                  <Badge tone={p.active ? "mint" : "neutral"}>{p.active ? "Active" : "Hidden"}</Badge>
                </div>
                <button onClick={() => open(p)} className="rounded-full p-2 text-mist hover:bg-white/5 hover:text-cream" aria-label={`Edit ${p.name}`}>
                  <Pencil className="size-4" />
                </button>
              </div>
              <p className="mt-3 font-display text-xl font-semibold">{p.name}</p>
              <p className="text-sm text-mist">{p.tagline}</p>
              <p className="mt-4 font-display text-4xl font-bold">
                {p.price === 0 ? "Free" : money(p.price)}
                {p.price > 0 && <span className="text-sm font-normal text-mist"> / {p.interval}</span>}
              </p>
              <ul className="mt-4 flex-1 space-y-2 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-coral-400" />{f}</li>
                ))}
              </ul>
              <p className="mt-5 flex items-center gap-2 border-t border-white/5 pt-4 text-sm text-mist">
                <Users className="size-4" /> {compact(p.subscribers)} subscribers
              </p>
            </Card>
          ))}
        </div>
      )}

      <Card className="mt-6">
        <CardHeader title="Access rules" description="Which catalog sections each plan unlocks. Enforced by the API when issuing stream URLs." />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-left text-xs tracking-wider text-mist uppercase">
                <th className="py-2 font-medium">Section</th>
                {data?.map((p) => <th key={p.id} className="py-2 font-medium">{p.name}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {ACCESS_KEYS.map((a) => (
                <tr key={a.key}>
                  <td className="py-3">{a.label}</td>
                  {data?.map((p) => (
                    <td key={p.id} className="py-3">
                      <Toggle
                        checked={access[p.id]?.[a.key] ?? false}
                        onChange={(v) => {
                          setAccess((s) => ({ ...s, [p.id]: { ...(s[p.id] ?? { emerging: true, major: false, collab: false, rooms: false }), [a.key]: v } }));
                          toast(`${p.name}: ${a.label} ${v ? "enabled" : "disabled"}`, "info");
                        }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? `Edit ${editing.name}` : "New plan"}>
        {editing && (
          <div className="space-y-4">
            <Field label="Name">
              <input className="field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price (USD)">
                <input type="number" step="0.01" min={0} className="field" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
              </Field>
              <Field label="Interval">
                <select className="field" value={editing.interval} onChange={(e) => setEditing({ ...editing, interval: e.target.value as SubscriptionPlan["interval"] })}>
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                </select>
              </Field>
            </div>
            <Field label="Tagline">
              <input className="field" value={editing.tagline} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} />
            </Field>
            <Field label="Features" hint="One per line">
              <textarea rows={5} className="field" value={features} onChange={(e) => setFeatures(e.target.value)} />
            </Field>
            <div className="flex flex-wrap gap-6">
              <Toggle checked={editing.active} onChange={(v) => setEditing({ ...editing, active: v })} label="Active" />
              <Toggle checked={!!editing.highlighted} onChange={(v) => setEditing({ ...editing, highlighted: v })} label="Highlight on pricing page" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
              <Button loading={saving} disabled={!editing.name.trim()} onClick={save}>Save plan</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
