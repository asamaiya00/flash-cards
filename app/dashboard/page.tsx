import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SessionStatusCard } from "../auth-ui";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const user = await currentUser();
  const displayName =
    user?.firstName ??
    user?.fullName ??
    user?.primaryEmailAddress?.emailAddress ??
    "there";

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16 dark:bg-black">
      <div className="w-full max-w-5xl rounded-[2rem] border border-border/70 bg-card p-8 shadow-sm sm:p-10">
        <div className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
            Dashboard
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Welcome back, {displayName}.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
            You are signed in and ready to review cards, build new decks, and
            keep your study flow moving.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <SessionStatusCard />

          <section className="rounded-3xl border border-border/70 bg-background p-6">
            <p className="text-sm font-medium text-muted-foreground">
              Your next steps
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground">
              <li>Create your first deck.</li>
              <li>Add cards for the topic you are studying.</li>
              <li>Start a review session and track your progress.</li>
            </ul>
          </section>

          <section className="rounded-3xl border border-border/70 bg-background p-6">
            <p className="text-sm font-medium text-muted-foreground">
              Protected route
            </p>
            <p className="mt-3 text-2xl font-semibold">
              Clerk handles the gatekeeping.
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Signed-in users land here automatically, and signed-out visitors
              are redirected back to the homepage.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
