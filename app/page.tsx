import { getDatabaseStatus } from "@/lib/db";
import { SessionStatusCard } from "./auth-ui";

export default async function Home() {
  const databaseStatus = await getDatabaseStatus();

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16 dark:bg-black">
      <div className="w-full max-w-4xl rounded-[2rem] border border-border/70 bg-card p-8 shadow-sm sm:p-10">
        <div className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
            Clerk + Next.js + Drizzle + Neon
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Authentication and database access are ready.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
            Use the navigation above to sign up or sign in. Clerk is running in
            keyless mode, and Drizzle is configured to talk to your Neon
            Postgres database on the server.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <SessionStatusCard />

          <section className="rounded-3xl border border-border/70 bg-background p-6">
            <p className="text-sm font-medium text-muted-foreground">
              Neon database
            </p>

            <p className="mt-3 text-2xl font-semibold">
              {databaseStatus.ok ? "Connected successfully" : "Connection failed"}
            </p>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {databaseStatus.ok
                ? `Drizzle reached the ${databaseStatus.databaseName} database.`
                : databaseStatus.error}
            </p>

            {databaseStatus.ok ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Server time: {databaseStatus.connectedAt}
              </p>
            ) : null}
          </section>

          <section className="rounded-3xl border border-border/70 bg-background p-6">
            <p className="text-sm font-medium text-muted-foreground">
              First run checklist
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground">
              <li>Open Sign up from the top-right nav.</li>
              <li>Finish creating your first test user.</li>
              <li>Confirm the header switches to a signed-in state.</li>
              <li>Refresh this page and confirm the Neon card stays green.</li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
