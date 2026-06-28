"use client";

import {
  SignInButton,
  SignUpButton,
  UserButton,
  useAuth,
  useUser,
} from "@clerk/nextjs";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  BILLING_PLAN_SLUGS,
  getBillingPlanName,
} from "@/lib/billing";
import { cn } from "@/lib/utils";

const DASHBOARD_URL = "/dashboard";

type AuthButtonsProps = {
  className?: string;
  buttonClassName?: string;
};

function AuthButtons({ className, buttonClassName }: AuthButtonsProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <SignInButton
        mode="modal"
        forceRedirectUrl={DASHBOARD_URL}
        fallbackRedirectUrl={DASHBOARD_URL}
        signUpForceRedirectUrl={DASHBOARD_URL}
        signUpFallbackRedirectUrl={DASHBOARD_URL}
      >
        <Button
          type="button"
          variant="outline"
          size="lg"
          className={cn("rounded-full px-4", buttonClassName)}
        >
          Sign in
        </Button>
      </SignInButton>

      <SignUpButton
        mode="modal"
        forceRedirectUrl={DASHBOARD_URL}
        fallbackRedirectUrl={DASHBOARD_URL}
        signInForceRedirectUrl={DASHBOARD_URL}
        signInFallbackRedirectUrl={DASHBOARD_URL}
      >
        <Button
          type="button"
          size="lg"
          className={cn("rounded-full px-4", buttonClassName)}
        >
          Sign up
        </Button>
      </SignUpButton>
    </div>
  );
}

export function HeaderAuth() {
  const { has, isLoaded, userId } = useAuth();

  if (!isLoaded) {
    return (
      <div className="h-10 w-[11.5rem] animate-pulse rounded-full bg-muted" />
    );
  }

  if (userId) {
    const currentPlan = has?.({ plan: BILLING_PLAN_SLUGS.pro })
      ? BILLING_PLAN_SLUGS.pro
      : BILLING_PLAN_SLUGS.free;

    return (
      <div className="flex items-center gap-3">
        <Link
          href="/pricing"
          className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {getBillingPlanName(currentPlan)}
        </Link>
        <UserButton />
      </div>
    );
  }

  return (
    <AuthButtons />
  );
}

export function HomePageAuthButtons() {
  return (
    <AuthButtons
      className="flex-col sm:flex-row"
      buttonClassName="h-11 px-6 text-base sm:px-8"
    />
  );
}

export function SessionStatusCard() {
  const { isLoaded, userId } = useAuth();
  const { user } = useUser();
  const identifier =
    user?.primaryEmailAddress?.emailAddress ?? user?.fullName ?? userId;

  return (
    <section className="rounded-3xl border border-border/70 bg-background p-6">
      <p className="text-sm font-medium text-muted-foreground">
        Current session
      </p>

      <p className="mt-3 text-2xl font-semibold">
        {!isLoaded
          ? "Checking session..."
          : userId
            ? "Signed in successfully"
            : "Signed out"}
      </p>

      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {!isLoaded
          ? "Clerk is loading your session in the browser."
          : userId
            ? `You're signed in as ${identifier}.`
            : "Create your first test user from the Sign up button in the header."}
      </p>

      {isLoaded && userId ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Clerk user ID: {userId}
        </p>
      ) : null}
    </section>
  );
}
