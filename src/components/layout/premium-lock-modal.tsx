"use client";

import Image from "next/image";
import { Crown } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { ButtonLink } from "@/components/ui/button";
import { usePlayer } from "@/contexts/player-context";
import { useAuth } from "@/contexts/auth-context";

/** Shown when a non-premium user tries to play major / collab content. */
export function PremiumLockModal() {
  const { lockedTrack, dismissLocked } = usePlayer();
  const { user } = useAuth();
  return (
    <Modal open={!!lockedTrack} onClose={dismissLocked}>
      {lockedTrack && (
        <div className="text-center">
          <div className="relative mx-auto size-28 overflow-hidden rounded-3xl">
            <Image src={lockedTrack.artwork} alt="" fill sizes="112px" className="object-cover" />
            <div className="absolute inset-0 grid place-items-center bg-ink-950/50">
              <Crown className="size-8 text-gold-400" />
            </div>
          </div>
          <h3 className="mt-5 font-display text-2xl">
            <span className="font-bold">Unlock</span> <span className="font-extralight italic">Premium</span>
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-mist">
            <span className="text-cream">{lockedTrack.title}</span> by {lockedTrack.artistLine} is part of the {lockedTrack.section === "collab" ? "Special Collaborations" : "Major Artists"} catalog, available to Premium subscribers.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <ButtonLink href="/premium" onClick={dismissLocked}>
              <Crown className="size-4" /> See Premium plans
            </ButtonLink>
            {!user && (
              <ButtonLink href="/login" variant="outline" onClick={dismissLocked}>
                I already subscribe
              </ButtonLink>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
