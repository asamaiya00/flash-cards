import { auth, currentUser } from "@clerk/nextjs/server";
import { count, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";

import { NewDeckDialog } from "@/components/new-deck-dialog";
import {
  BILLING_PLAN_SLUGS,
  FREE_DECK_LIMIT,
  canCreateDeck,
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
import { db } from "@/lib/db";
import { cards, decks } from "@/lib/schema";
import { cn } from "@/lib/utils";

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

export default async function DashboardPage() {
  const { has, userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const user = await currentUser();
  const displayName =
    user?.firstName ??
    user?.fullName ??
    user?.primaryEmailAddress?.emailAddress ??
    "there";
  const deckRows = await db
    .select({
      id: decks.id,
      title: decks.title,
      description: decks.description,
      createdAt: decks.createdAt,
      updatedAt: decks.updatedAt,
      cardCount: count(cards.id),
    })
    .from(decks)
    .leftJoin(cards, eq(cards.deckId, decks.id))
    .where(eq(decks.userId, userId))
    .groupBy(
      decks.id,
      decks.title,
      decks.description,
      decks.createdAt,
      decks.updatedAt,
    )
    .orderBy(desc(decks.updatedAt), desc(decks.createdAt));
  const userDecks = deckRows.map((deck) => ({
    ...deck,
    cardCount: Number(deck.cardCount),
  }));
  const totalCards = userDecks.reduce((sum, deck) => sum + deck.cardCount, 0);
  const decksWithDescriptions = userDecks.filter((deck) =>
    deck.description?.trim(),
  ).length;
  const latestDeck = userDecks[0];
  const currentPlan = getCurrentBillingPlan(has);
  const isPro = currentPlan === BILLING_PLAN_SLUGS.pro;
  const userCanCreateDeck = canCreateDeck(has, userDecks.length);

  return (
    <main className="flex-1 bg-zinc-50 dark:bg-black">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-4">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
              Dashboard
            </p>
            <div className="space-y-2">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                Your decks
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-muted-foreground">
                Keep your study sets organized, {displayName}. Create a deck,
                add cards, and keep your next review session within reach.
              </p>
            </div>
          </div>

          <NewDeckDialog
            canCreateDeck={userCanCreateDeck}
            buttonClassName="rounded-full px-5"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Card>
            <CardHeader>
              <CardDescription>Total decks</CardDescription>
              <CardTitle className="text-3xl">{userDecks.length}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                {userDecks.length === 0
                  ? "You have not created any decks yet."
                  : isPro
                    ? `Your study library is spread across ${userDecks.length} deck${userDecks.length === 1 ? "" : "s"}.`
                    : `${userDecks.length} of ${FREE_DECK_LIMIT} decks on your Free plan.`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Total cards</CardDescription>
              <CardTitle className="text-3xl">{totalCards}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                {totalCards === 0
                  ? "Add cards to a deck to start building a review queue."
                  : `${totalCards} card${totalCards === 1 ? "" : "s"} are ready to study across your decks.`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Deck notes</CardDescription>
              <CardTitle className="text-3xl">{decksWithDescriptions}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                {latestDeck
                  ? `Latest update: ${latestDeck.title}.`
                  : "Your latest deck will show up here once you create one."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Plan</CardDescription>
              <CardTitle className="text-3xl">
                {getBillingPlanName(currentPlan)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm leading-6 text-muted-foreground">
                  {isPro
                    ? "Unlimited decks included with Pro."
                    : `${userDecks.length} of ${FREE_DECK_LIMIT} decks used on Free.`}
                </p>
                <Link
                  href="/pricing"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "rounded-full",
                  )}
                >
                  {isPro ? "Manage plan" : "Upgrade"}
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card/95">
          <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <CardTitle>Your deck list</CardTitle>
              <CardDescription>
                Review what you have already created and jump back into
                studying.
              </CardDescription>
            </div>

            {userDecks.length > 0 ? (
              <NewDeckDialog
                canCreateDeck={userCanCreateDeck}
                buttonVariant="outline"
                buttonSize="default"
                buttonClassName="rounded-full"
              />
            ) : null}
          </CardHeader>

          <CardContent>
            {userDecks.length === 0 ? (
              <div className="flex flex-col items-start gap-4 rounded-[1.5rem] border border-dashed border-border/80 bg-background/70 p-8">
                <div className="space-y-2">
                  <h2 className="text-2xl font-semibold tracking-tight">
                    No decks yet
                  </h2>
                  <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                    Create your first deck to start organizing topics, adding
                    cards, and keeping review sessions in one place.
                  </p>
                </div>

                <NewDeckDialog
                  canCreateDeck={userCanCreateDeck}
                  buttonLabel="Add your first deck"
                  buttonClassName="rounded-full px-5"
                />
              </div>
            ) : (
              <div className="space-y-3">
                {userDecks.map((deck) => (
                  <section
                    key={deck.id}
                    className="flex flex-col gap-4 rounded-[1.5rem] border border-border/70 bg-background/80 p-5 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold">{deck.title}</h2>
                        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                          {deck.cardCount} card
                          {deck.cardCount === 1 ? "" : "s"}
                        </span>
                      </div>
                      <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                        {deck.description?.trim() ||
                          "No description yet. Add a quick summary so this deck is easy to spot later."}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col gap-1 text-sm text-muted-foreground sm:items-end">
                      <span>Updated {formatDate(deck.updatedAt)}</span>
                      <span>
                        {deck.cardCount === 0
                          ? "Ready for your first card"
                          : "Ready to review"}
                      </span>
                      <Link
                        href={`/decks/${deck.id}`}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                          "mt-2 rounded-full",
                        )}
                      >
                        Open deck
                      </Link>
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
