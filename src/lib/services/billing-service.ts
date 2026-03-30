export interface BillingPlan {
  id: "starter" | "growth" | "scale";
  monthlyPrice: number;
  stripePriceId?: string;
}

export const BILLING_PLANS: BillingPlan[] = [
  { id: "starter", monthlyPrice: 49, stripePriceId: process.env.STRIPE_PRICE_STARTER },
  { id: "growth", monthlyPrice: 129, stripePriceId: process.env.STRIPE_PRICE_GROWTH },
  { id: "scale", monthlyPrice: 299, stripePriceId: process.env.STRIPE_PRICE_SCALE }
];

export function getBillingPlan(planId: BillingPlan["id"]) {
  return BILLING_PLANS.find((plan) => plan.id === planId);
}
