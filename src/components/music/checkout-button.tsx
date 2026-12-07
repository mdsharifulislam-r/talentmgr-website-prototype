"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { billingService } from "@/services";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { USE_MOCK } from "@/lib/api/client";

export function CheckoutButton({ planId, price, highlighted }: { planId: string; price: number; highlighted?: boolean }) {
  const { user, updateUser } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  if (price === 0) {
    return (
      <Button variant="outline" className="w-full" onClick={() => router.push(user ? "/emerging" : "/register")}>
        {user ? "Start listening" : "Join free"}
      </Button>
    );
  }
  if (user?.isPremium) {
    return <Button variant="outline" className="w-full" onClick={() => router.push("/account")}>Manage subscription</Button>;
  }

  async function go() {
    if (!user) return router.push("/login?next=/premium");
    setLoading(true);
    try {
      const { url } = await billingService.checkout(planId);
      if (USE_MOCK) {
        updateUser({ isPremium: true, role: user!.role === "listener" ? "premium" : user!.role });
        toast("Welcome to Premium 🎉");
        router.push(url);
      } else {
        window.location.href = url; // hosted payment page
      }
    } catch {
      toast("Checkout failed  please try again", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant={highlighted ? "primary" : "secondary"} className="w-full" loading={loading} onClick={go}>
      Get {price < 50 ? "Premium" : "Annual"}
    </Button>
  );
}
