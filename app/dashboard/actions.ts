"use server";

import { auth } from "@clerk/nextjs/server";
import { count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { canCreateDeck, FREE_DECK_LIMIT } from "@/lib/billing";
import { db } from "@/lib/db";
import { decks } from "@/lib/schema";

const createDeckSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(80, "Title must be 80 characters or less."),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or less.")
    .optional()
    .transform((value) => value?.trim() || undefined),
});

export type CreateDeckInput = z.input<typeof createDeckSchema>;

export type CreateDeckResult =
  | {
      status: "success";
    }
  | {
      status: "error";
      formError?: string;
      fieldErrors?: {
        title?: string;
        description?: string;
      };
    };

export async function createDeck(
  input: CreateDeckInput,
): Promise<CreateDeckResult> {
  const { has, userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const parsed = createDeckSchema.safeParse(input);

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

  const [{ deckCount }] = await db
    .select({ deckCount: count() })
    .from(decks)
    .where(eq(decks.userId, userId));

  if (!canCreateDeck(has, Number(deckCount))) {
    return {
      status: "error",
      formError: `Free accounts can create up to ${FREE_DECK_LIMIT} decks. Upgrade to Pro for unlimited decks.`,
    };
  }

  try {
    await db.insert(decks).values({
      id: crypto.randomUUID(),
      userId,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
    });
  } catch {
    return {
      status: "error",
      formError: "Unable to create a deck right now. Please try again.",
    };
  }

  revalidatePath("/dashboard");

  return {
    status: "success",
  };
}
