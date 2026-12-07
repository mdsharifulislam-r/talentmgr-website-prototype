/** Premium plans, the user's subscription and payment history. */
import { api, mock, USE_MOCK } from "@/lib/api/client";
import * as db from "@/data/mock";
import type { Payment, Subscription, SubscriptionPlan } from "@/types";

export const billingService = {
  getPlans(): Promise<SubscriptionPlan[]> {
    if (!USE_MOCK) return api.get("/subscriptions/plans");
    return mock(db.plans.filter((p) => p.active));
  },
  getMySubscription(): Promise<Subscription | null> {
    if (!USE_MOCK) return api.get("/me/subscription");
    return mock(db.currentSubscription);
  },
  /**
   * Starts checkout. The backend should create a payment-gateway session
   * (Stripe / PayPal / etc.) and return its hosted URL.
   */
  checkout(planId: string): Promise<{ url: string }> {
    if (!USE_MOCK) return api.post("/subscriptions/checkout", { planId });
    return mock({ url: `/account?checkout=success&plan=${planId}` }, 700);
  },
  cancel(): Promise<Subscription> {
    if (!USE_MOCK) return api.post("/me/subscription/cancel");
    return mock({ ...db.currentSubscription, cancelAtPeriodEnd: true });
  },
  resume(): Promise<Subscription> {
    if (!USE_MOCK) return api.post("/me/subscription/resume");
    return mock({ ...db.currentSubscription, cancelAtPeriodEnd: false });
  },
  getPayments(): Promise<Payment[]> {
    if (!USE_MOCK) return api.get("/me/payments");
    return mock(db.payments);
  },
};
