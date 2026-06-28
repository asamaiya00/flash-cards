export const BILLING_PLAN_SLUGS = {
  free: "free_user",
  pro: "pro",
} as const;

export const FREE_DECK_LIMIT = 3;

export type BillingPlanSlug =
  (typeof BILLING_PLAN_SLUGS)[keyof typeof BILLING_PLAN_SLUGS];

type PlanChecker = (params: { plan: string }) => boolean;

export function getCurrentBillingPlan(has: PlanChecker): BillingPlanSlug {
  return has({ plan: BILLING_PLAN_SLUGS.pro })
    ? BILLING_PLAN_SLUGS.pro
    : BILLING_PLAN_SLUGS.free;
}

export function getBillingPlanName(plan: BillingPlanSlug) {
  return plan === BILLING_PLAN_SLUGS.pro ? "Pro" : "Free";
}

export function canCreateDeck(has: PlanChecker, deckCount: number) {
  if (has({ plan: BILLING_PLAN_SLUGS.pro })) {
    return true;
  }

  return deckCount < FREE_DECK_LIMIT;
}
