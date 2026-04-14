import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set.");
}

export const db = drizzle({
  connection: {
    url: databaseUrl,
    ssl: true,
  },
});

export type DatabaseStatus =
  | {
      ok: true;
      connectedAt: string;
      databaseName: string;
    }
  | {
      ok: false;
      error: string;
    };

export async function getDatabaseStatus(): Promise<DatabaseStatus> {
  try {
    const result = await db.execute(
      "select current_database() as database_name, now() as connected_at",
    );
    const row = result[0];

    return {
      ok: true,
      connectedAt: String(row?.connected_at ?? "unknown"),
      databaseName: String(row?.database_name ?? "unknown"),
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to connect to the database.",
    };
  }
}
