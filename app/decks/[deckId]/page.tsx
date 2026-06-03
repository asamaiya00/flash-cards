import { auth } from "@clerk/nextjs/server";
import { and, desc, eq } from "drizzle-orm";
import { ArrowLeft, GraduationCap } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { CardEditorDialog } from "@/components/card-editor-dialog";
import { DeckEditorDialog } from "@/components/deck-editor-dialog";
import { DeleteCardDialog } from "@/components/delete-card-dialog";
import { DeleteDeckDialog } from "@/components/delete-deck-dialog";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { db } from "@/lib/db";
import { cards, decks } from "@/lib/schema";

type DeckPageProps = {
  params: Promise<{
    deckId: string;
  }>;
};

function formatDate(date: Date | string | null) {
  if (!date) {
    return "just now";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export default async function DeckPage({ params }: DeckPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const { deckId } = await params;
  const [deck] = await db
    .select({
      id: decks.id,
      title: decks.title,
      description: decks.description,
      createdAt: decks.createdAt,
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
      createdAt: cards.createdAt,
      updatedAt: cards.updatedAt,
    })
    .from(cards)
    .where(eq(cards.deckId, deck.id))
    .orderBy(desc(cards.updatedAt), desc(cards.createdAt));

  const firstCreatedCard = deckCards.reduce<(typeof deckCards)[number] | null>(
    (oldestCard, card) => {
      if (!oldestCard) {
        return card;
      }

      return new Date(card.createdAt).getTime() <
        new Date(oldestCard.createdAt).getTime()
        ? card
        : oldestCard;
    },
    null,
  );
  const latestCard = deckCards[0];

  return (
    <main className="flex-1 bg-zinc-50 dark:bg-black">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
        <div className="flex flex-col gap-5">
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "w-fit rounded-full px-3",
            )}
          >
            <ArrowLeft />
            Back to dashboard
          </Link>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-4">
              <div className="space-y-2">
                <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                  {deck.title}
                </h1>
                <p className="max-w-3xl text-lg leading-8 text-muted-foreground">
                  {deck.description?.trim() ||
                    "This deck does not have a description yet. Add one so it is easier to recognize from your dashboard."}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {deckCards.length > 0 ? (
                <Link
                  href={`/decks/${deck.id}/study`}
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "rounded-full",
                  )}
                >
                  <GraduationCap />
                  Study
                </Link>
              ) : null}
              <DeckEditorDialog
                deckId={deck.id}
                initialTitle={deck.title}
                initialDescription={deck.description}
                buttonLabel="Edit"
                buttonClassName="rounded-full"
              />
              <DeleteDeckDialog
                deckId={deck.id}
                deckTitle={deck.title}
                buttonLabel="Delete"
                buttonClassName="rounded-full"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardDescription>Total cards</CardDescription>
              <CardTitle className="text-3xl">{deckCards.length}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                {deckCards.length === 0
                  ? "Add your first card to start studying this deck."
                  : `${deckCards.length} card${deckCards.length === 1 ? "" : "s"} are ready in this deck.`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Created</CardDescription>
              <CardTitle className="text-3xl">
                {formatDate(deck.createdAt)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                {firstCreatedCard
                  ? `First card added on ${formatDate(firstCreatedCard.createdAt)}.`
                  : "No cards yet, so this deck is still waiting for its first prompt."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Latest activity</CardDescription>
              <CardTitle className="text-3xl">
                {latestCard ? `Card ${latestCard.position + 1}` : "No cards yet"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                {latestCard
                  ? `Most recently updated on ${formatDate(latestCard.updatedAt)}.`
                  : "Add a card to begin building your review set."}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card/95">
          <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between pb-4">
            <div className="space-y-1">
              <CardTitle>Cards</CardTitle>
              <CardDescription>
                Review the prompts and answers already in this deck, study them,
                or expand them whenever you need.
              </CardDescription>
            </div>

            {deckCards.length > 0 ? (
              <CardEditorDialog
                deckId={deck.id}
                buttonVariant="outline"
                buttonSize="default"
                buttonLabel="Add new card"
                buttonClassName="rounded-full"
              />
            ) : null}
          </CardHeader>

          <CardContent>
            {deckCards.length === 0 ? (
              <div className="flex flex-col items-start gap-4 rounded-[1.5rem] border border-dashed border-border/80 bg-background/70 p-8">
                <div className="space-y-2">
                  <h2 className="text-2xl font-semibold tracking-tight">
                    No cards yet
                  </h2>
                  <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                    Add your first card to start turning this deck into a study
                    session.
                  </p>
                </div>

                <CardEditorDialog
                  deckId={deck.id}
                  buttonLabel="Add your first card"
                  buttonClassName="rounded-full px-5"
                />
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {deckCards.map((card) => (
                  <section
                    key={card.id}
                    className="flex h-full flex-col gap-4 rounded-[1.5rem] border border-border/70 bg-background/80 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                        Card {card.position + 1}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <CardEditorDialog
                          deckId={deck.id}
                          card={{
                            id: card.id,
                            front: card.front,
                            back: card.back,
                          }}
                          buttonLabel="Edit"
                          buttonClassName="rounded-full"
                        />
                        <DeleteCardDialog deckId={deck.id} cardId={card.id} />
                      </div>
                    </div>

                    <div className="grid flex-1 gap-4">
                      <div className="space-y-2">
                        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
                          Front
                        </p>
                        <p className="text-sm leading-7 text-foreground">
                          {card.front}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
                          Back
                        </p>
                        <p className="text-sm leading-7 text-foreground">
                          {card.back}
                        </p>
                      </div>
                    </div>
                  </section>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
