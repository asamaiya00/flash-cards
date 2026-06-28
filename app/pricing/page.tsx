import { PricingTable } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";

import {
  FREE_DECK_LIMIT,
  getBillingPlanName,
  getCurrentBillingPlan,
} from "@/lib/billing";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default async function PricingPage() {
  const { userId, has } = await auth();
  const currentPlan = userId ? getCurrentBillingPlan(has) : null;

  return (
    <main className="flex-1 bg-zinc-50 dark:bg-black">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-4">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
              Billing
            </p>
            <div className="space-y-2">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                Choose your plan
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-muted-foreground">
                Start with Free, then upgrade to Pro when you need more from
                your study workflow.
              </p>
            </div>
          </div>

          {userId ? (
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "rounded-full",
              )}
            >
              Back to dashboard
            </Link>
          ) : null}
        </div>

        {currentPlan ? (
          <Card className="bg-card/95">
            <CardHeader>
              <CardDescription>Current plan</CardDescription>
              <CardTitle className="text-3xl">
                {getBillingPlanName(currentPlan)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                Clerk Billing handles plan changes, checkout, and subscription
                management below.
              </p>
            </CardContent>
          </Card>
        ) : null}

        <Card className="bg-card/95">
          <CardHeader>
            <CardTitle>Plans</CardTitle>
            <CardDescription>
              Subscribe or manage your plan below.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 p-6">

            <PricingTable />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
