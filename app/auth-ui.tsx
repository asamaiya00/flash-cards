"use client";

import {
  SignInButton,
  SignUpButton,
  UserButton,
  useAuth,
  useUser,
} from "@clerk/nextjs";

export function HeaderAuth() {
  const { isLoaded, userId } = useAuth();

  if (!isLoaded) {
    return (
      <div className="h-10 w-[11.5rem] animate-pulse rounded-full bg-muted" />
    );
  }

  if (userId) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground">Signed in</span>
        <UserButton />
      </div>
    );
  }

  return (
    <>
      <SignInButton mode="modal">
        <button
          type="button"
          className="inline-flex h-10 items-center justify-center rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          Sign in
        </button>
      </SignInButton>

      <SignUpButton mode="modal">
        <button
          type="button"
          className="inline-flex h-10 items-center justify-center rounded-full bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
        >
          Sign up
        </button>
      </SignUpButton>
    </>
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
