"use client";

import { Crown } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";

export function PremiumNotice({ what }: { what: string }) {
  const { isPremium, ready } = useAuth();
  if (!ready || isPremium) return null;
  return (
    <div className="mt-8 flex flex-col items-start gap-4 rounded-3xl border border-gold-400/20 bg-gradient-to-r from-gold-400/10 to-transparent p-5 sm:flex-row sm:items-center">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gold-400/15">
        <Crown className="size-5 text-gold-400" />
      </span>
      <div className="flex-1">
        <p className="font-semibold">Premium content</p>
        <p className="text-sm text-mist">Browse freely  playback of {what} requires a Premium subscription.</p>
      </div>
      <ButtonLink href="/premium" size="sm">Unlock Premium</ButtonLink>
    </div>
  );
}
