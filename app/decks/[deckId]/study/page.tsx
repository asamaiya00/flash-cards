import { auth } from "@clerk/nextjs/server";
import { and, asc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { StudySession } from "@/components/study-session";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/lib/db";
import { cards, decks } from "@/lib/schema";
import { cn } from "@/lib/utils";

type StudyPageProps = {
  params: Promise<{
    deckId: string;
  }>;
};

export default async function StudyPage({ params }: StudyPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const { deckId } = await params;
  const [deck] = await db
    .select({
      id: decks.id,
      title: decks.title,
    })
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)))
    .limit(1);

  if (!deck) {
    notFound();
  }

  const deckCards = await db
    .select({
      id: cards.id,
      front: cards.front,
      back: cards.back,
      position: cards.position,
    })
    .from(cards)
    .where(eq(cards.deckId, deck.id))
    .orderBy(asc(cards.position), asc(cards.createdAt));

  return (
    <main className="flex-1 bg-zinc-50 dark:bg-black">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-6 py-10">
        <div className="flex flex-col gap-5">
          <Link
            href={`/decks/${deck.id}`}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "w-fit rounded-full px-3",
            )}
          >
            <ArrowLeft />
            Back to cards
          </Link>

          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
              Study
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              {deck.title}
            </h1>
            <p className="max-w-3xl text-lg leading-8 text-muted-foreground">
              Work through each card, reveal the back, then mark whether you got
              it correct.
            </p>
          </div>
        </div>

        <StudySession cards={deckCards} />
      </div>
    </main>
  );
}
