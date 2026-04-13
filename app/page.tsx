import { SessionStatusCard } from "./auth-ui";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16 dark:bg-black">
      <div className="w-full max-w-4xl rounded-[2rem] border border-border/70 bg-card p-8 shadow-sm sm:p-10">
        <div className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
            Clerk + Next.js App Router
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Authentication is ready in keyless mode.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
            Use the navigation above to sign up or sign in. Clerk will create
            temporary development keys automatically, so you can test the flow
            without configuring env vars first.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <SessionStatusCard />

          <section className="rounded-3xl border border-border/70 bg-background p-6">
            <p className="text-sm font-medium text-muted-foreground">
              First run checklist
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground">
              <li>Open Sign up from the top-right nav.</li>
              <li>Finish creating your first test user.</li>
              <li>Confirm the header switches to a signed-in state.</li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
