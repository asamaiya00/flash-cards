import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { HomePageAuthButtons } from "./auth-ui";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect("/dashboard");
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16 dark:bg-black">
      <div className="w-full max-w-3xl rounded-[2rem] border border-border/70 bg-card p-8 shadow-sm sm:p-12">
        <div className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
            Flash Cards
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Focus on studying, not signing in.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
            Sign in to open your dashboard and keep your decks, cards, and
            review sessions in one place. If you are new here, create an
            account to get started.
          </p>
        </div>

        <div className="mt-10 flex justify-center sm:justify-start">
          <HomePageAuthButtons />
        </div>
      </div>
    </main>
  );
}
