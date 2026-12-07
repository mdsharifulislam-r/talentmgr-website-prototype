"use client";

import Link from "next/link";
import { ArrowRight, BadgeCheck, Crown, DollarSign, Disc3, FileWarning, Mic2, Star, Users } from "lucide-react";
import { adminService } from "@/services";
import { useAsync } from "@/hooks/use-async";
import { useAuth } from "@/contexts/auth-context";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { AreaChart, BarChart } from "@/components/ui/charts";
import { Skeleton } from "@/components/ui/skeleton";
import { compact, money } from "@/lib/utils";

const activity = [
  { who: "Nova Reyes", what: "submitted mixtape “Neon Prayer (Deluxe)”", when: "12m ago" },
  { who: "Velvet Harbor", what: "submitted split sheet for “Velvet Reprise”", when: "1h ago" },
  { who: "rights@labelco.example", what: "filed a copyright complaint", when: "3h ago" },
  { who: "Lumi Asante", what: "booked a promo placement for “Rooftop Season”", when: "6h ago" },
  { who: "Mia Chen", what: "upgraded to Premium Annual", when: "9h ago" },
  { who: "Dex Monroe", what: "requested artist verification", when: "1d ago" },
];

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const { data, loading } = useAsync(() => adminService.getOverview(), []);
  const isAdmin = user?.role === "admin";

  return (
    <>
      <PageHeader title="Platform" light="overview" description="Health of the catalog, community and revenue at a glance." />

      {loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total users" value={compact(data.totalUsers)} change={8.2} icon={Users} accent="violet" />
            <StatCard label="Premium subscribers" value={compact(data.premiumSubscribers)} change={11.6} icon={Crown} accent="gold" />
            <StatCard label="Artists" value={`${compact(data.emergingArtists)} / ${data.majorArtists}`} hint="emerging / major" icon={Mic2} accent="mint" />
            <StatCard label="Monthly revenue" value={money(data.monthlyRevenue, 0)} change={14.1} icon={DollarSign} accent="coral" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <CardHeader title="Revenue" description="Subscriptions + promotions + eligible collab revenue" />
              <BarChart data={data.revenueSeries} format={(n) => "$" + compact(n)} />
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader title="New signups" description="Last 30 days" />
              <AreaChart data={data.signupsSeries} color="var(--color-violet-400)" />
            </Card>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Needs attention" description="Queues waiting on an administrator" />
              <div className="space-y-2">
                {[
                  { label: "Music submissions to review", n: data.pendingSubmissions, href: "/admin/music", icon: Disc3 },
                  { label: "Artist verifications pending", n: data.pendingVerifications, href: "/admin/artists", icon: BadgeCheck },
                  { label: "Open copyright & content reports", n: data.openReports, href: "/admin/moderation", icon: FileWarning },
                  { label: "Split sheets awaiting approval", n: 1, href: "/admin/collaborations", icon: Star },
                ].map((q) => (
                  <Link
                    key={q.label}
                    href={isAdmin ? q.href : "/admin"}
                    className="group flex items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3 transition hover:border-coral-400/30"
                  >
                    <span className="grid size-10 place-items-center rounded-xl bg-coral-500/10 text-coral-300">
                      <q.icon className="size-4" />
                    </span>
                    <span className="flex-1 text-sm">{q.label}</span>
                    <span className="font-display text-xl font-semibold">{q.n}</span>
                    {isAdmin && <ArrowRight className="size-4 text-mist transition group-hover:translate-x-1" />}
                  </Link>
                ))}
              </div>
            </Card>
            <Card>
              <CardHeader title="Recent activity" />
              <ul className="space-y-3">
                {activity.map((a) => (
                  <li key={a.what} className="flex items-start gap-3 text-sm">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-violet-400" />
                    <p className="flex-1">
                      <span className="font-medium">{a.who}</span> <span className="text-mist">{a.what}</span>
                    </p>
                    <span className="shrink-0 text-xs text-mist">{a.when}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
