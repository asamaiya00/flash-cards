"use server";

import { auth } from "@clerk/nextjs/server";
import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { db } from "@/lib/db";
import { cards, decks } from "@/lib/schema";

const deckIdSchema = z.string().trim().min(1, "Deck not found.");
const deckDescriptionSchema = z
  .string()
  .trim()
  .max(500, "Description must be 500 characters or less.")
  .optional()
  .transform((value) => value?.trim() || undefined);

const updateDeckSchema = z.object({
  deckId: deckIdSchema,
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(80, "Title must be 80 characters or less."),
  description: deckDescriptionSchema,
});

const deleteDeckSchema = z.object({
  deckId: deckIdSchema,
});

const createCardSchema = z.object({
  deckId: deckIdSchema,
  front: z
    .string()
    .trim()
    .min(1, "Front is required.")
    .max(500, "Front must be 500 characters or less."),
  back: z
    .string()
    .trim()
    .min(1, "Back is required.")
    .max(2000, "Back must be 2000 characters or less."),
});

const updateCardSchema = createCardSchema.extend({
  cardId: z.string().trim().min(1, "Card not found."),
});

const deleteCardSchema = z.object({
  deckId: deckIdSchema,
  cardId: z.string().trim().min(1, "Card not found."),
});

type DeckFieldErrors = {
  title?: string;
  description?: string;
};

type CardFieldErrors = {
  front?: string;
  back?: string;
};

export type UpdateDeckInput = z.input<typeof updateDeckSchema>;
export type DeleteDeckInput = z.input<typeof deleteDeckSchema>;
export type CreateCardInput = z.input<typeof createCardSchema>;
export type UpdateCardInput = z.input<typeof updateCardSchema>;
export type DeleteCardInput = z.input<typeof deleteCardSchema>;

export type DeckActionResult =
  | {
      status: "success";
    }
  | {
      status: "error";
      formError?: string;
      fieldErrors?: DeckFieldErrors;
    };

export type DeleteDeckActionResult =
  | {
      status: "success";
    }
  | {
      status: "error";
      formError?: string;
    };

export type CardActionResult =
  | {
      status: "success";
    }
  | {
      status: "error";
      formError?: string;
      fieldErrors?: CardFieldErrors;
    };

async function requireUserId() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  return userId;
}

async function getOwnedDeck(userId: string, deckId: string) {
  const [deck] = await db
    .select({
      id: decks.id,
    })
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)))
    .limit(1);

  return deck ?? null;
}

function revalidateDeckViews(deckId: string) {
  revalidatePath("/dashboard");
  revalidatePath(`/decks/${deckId}`);
}

async function touchDeck(userId: string, deckId: string, updatedAt = new Date()) {
  await db
    .update(decks)
    .set({
      updatedAt,
    })
    .where(and(eq(decks.id, deckId), eq(decks.userId, userId)));
}

export async function updateDeck(
  input: UpdateDeckInput,
): Promise<DeckActionResult> {
  const userId = await requireUserId();
  const parsed = updateDeckSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;

    return {
      status: "error",
      fieldErrors: {
        title: fieldErrors.title?.[0],
        description: fieldErrors.description?.[0],
      },
    };
  }

  const ownedDeck = await getOwnedDeck(userId, parsed.data.deckId);

  if (!ownedDeck) {
    return {
      status: "error",
      formError: "Deck not found.",
    };
  }

  try {
    await db
      .update(decks)
      .set({
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        updatedAt: new Date(),
      })
      .where(and(eq(decks.id, parsed.data.deckId), eq(decks.userId, userId)));
  } catch {
    return {
      status: "error",
      formError: "Unable to update this deck right now. Please try again.",
    };
  }

  revalidateDeckViews(parsed.data.deckId);

  return {
    status: "success",
  };
}

export async function deleteDeck(
  input: DeleteDeckInput,
): Promise<DeleteDeckActionResult> {
  const userId = await requireUserId();
  const parsed = deleteDeckSchema.safeParse(input);

  if (!parsed.success) {
    return {
      status: "error",
      formError: "Deck not found.",
    };
  }

  try {
    const deletedDecks = await db
      .delete(decks)
      .where(and(eq(decks.id, parsed.data.deckId), eq(decks.userId, userId)))
      .returning({
        id: decks.id,
      });

    if (deletedDecks.length === 0) {
      return {
        status: "error",
        formError: "Deck not found.",
      };
    }
  } catch {
    return {
      status: "error",
      formError: "Unable to delete this deck right now. Please try again.",
    };
  }

  revalidateDeckViews(parsed.data.deckId);

  return {
    status: "success",
  };
}

export async function createCard(
  input: CreateCardInput,
): Promise<CardActionResult> {
  const userId = await requireUserId();
  const parsed = createCardSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;

    return {
      status: "error",
      fieldErrors: {
        front: fieldErrors.front?.[0],
        back: fieldErrors.back?.[0],
      },
    };
  }

  const ownedDeck = await getOwnedDeck(userId, parsed.data.deckId);

  if (!ownedDeck) {
    return {
      status: "error",
      formError: "Deck not found.",
    };
  }

  try {
    const now = new Date();
    const [lastCard] = await db
      .select({
        position: cards.position,
      })
      .from(cards)
      .where(eq(cards.deckId, parsed.data.deckId))
      .orderBy(desc(cards.position))
      .limit(1);

    await db.insert(cards).values({
      id: crypto.randomUUID(),
      deckId: parsed.data.deckId,
      front: parsed.data.front,
      back: parsed.data.back,
      position: (lastCard?.position ?? -1) + 1,
      updatedAt: now,
    });

    await touchDeck(userId, parsed.data.deckId, now);
  } catch {
    return {
      status: "error",
      formError: "Unable to add a new card right now. Please try again.",
    };
  }

  revalidateDeckViews(parsed.data.deckId);

  return {
    status: "success",
  };
}

export async function updateCard(
  input: UpdateCardInput,
): Promise<CardActionResult> {
  const userId = await requireUserId();
  const parsed = updateCardSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;

    return {
      status: "error",
      fieldErrors: {
        front: fieldErrors.front?.[0],
        back: fieldErrors.back?.[0],
      },
    };
  }

  const ownedDeck = await getOwnedDeck(userId, parsed.data.deckId);

  if (!ownedDeck) {
    return {
      status: "error",
      formError: "Deck not found.",
    };
  }

  try {
    const now = new Date();
    const updatedCards = await db
      .update(cards)
      .set({
        front: parsed.data.front,
        back: parsed.data.back,
        updatedAt: now,
      })
      .where(
        and(
          eq(cards.id, parsed.data.cardId),
          eq(cards.deckId, parsed.data.deckId),
        ),
      )
      .returning({
        id: cards.id,
      });

    if (updatedCards.length === 0) {
      return {
        status: "error",
        formError: "Card not found.",
      };
    }

    await touchDeck(userId, parsed.data.deckId, now);
  } catch {
    return {
      status: "error",
      formError: "Unable to update this card right now. Please try again.",
    };
  }

  revalidateDeckViews(parsed.data.deckId);

  return {
    status: "success",
  };
}

export async function deleteCard(
  input: DeleteCardInput,
): Promise<CardActionResult> {
  const userId = await requireUserId();
  const parsed = deleteCardSchema.safeParse(input);

  if (!parsed.success) {
    return {
      status: "error",
      formError: "Card not found.",
    };
  }

  const ownedDeck = await getOwnedDeck(userId, parsed.data.deckId);

  if (!ownedDeck) {
    return {
      status: "error",
      formError: "Deck not found.",
    };
  }

  try {
    const now = new Date();
    const deletedCards = await db
      .delete(cards)
      .where(
        and(
          eq(cards.id, parsed.data.cardId),
          eq(cards.deckId, parsed.data.deckId),
        ),
      )
      .returning({
        id: cards.id,
      });

    if (deletedCards.length === 0) {
      return {
        status: "error",
        formError: "Card not found.",
      };
    }

    await touchDeck(userId, parsed.data.deckId, now);
  } catch {
    return {
      status: "error",
      formError: "Unable to delete this card right now. Please try again.",
    };
  }

  revalidateDeckViews(parsed.data.deckId);

  return {
    status: "success",
  };
}
