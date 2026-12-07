"use client";

import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";

/** Hides admin-only sections from finance personnel (the API enforces this too). */
export function AdminOnly({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (user?.role !== "admin") {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Administrators only"
        description="Your finance role can access Overview, Finance and Reports. Ask an administrator if you need more access."
        action={<ButtonLink href="/admin/finance" variant="outline" size="sm">Go to Finance</ButtonLink>}
      />
    );
  }
  return <>{children}</>;
}
