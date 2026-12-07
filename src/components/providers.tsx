"use client";

import { AuthProvider } from "@/contexts/auth-context";
import { LibraryProvider } from "@/contexts/library-context";
import { PlayerProvider } from "@/contexts/player-context";
import { ToastProvider } from "@/contexts/toast-context";
import { PlayerBar } from "@/components/layout/player-bar";
import { PremiumLockModal } from "@/components/layout/premium-lock-modal";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <LibraryProvider>
          <PlayerProvider>
            {children}
            <PlayerBar />
            <PremiumLockModal />
          </PlayerProvider>
        </LibraryProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
