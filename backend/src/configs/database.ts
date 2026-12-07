import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

import { env } from "./env.js";
import logger from "./logger.js";

export const pgClient = postgres(env.DATABASE_URL, {
  max: 10,
  idle_timeout: 10,
  connect_timeout: 10,
  connection: {
    application_name: "syncropy",
  },
  debug:
    env.NODE_ENV === "development"
      ? (connection, query, parameters) => {
          logger.debug({ query, parameters }, "PostgreSQL query");
        }
      : undefined,
});

export const db = drizzle(pgClient);

// Verify database connectivity
export async function checkDatabaseConnection(): Promise<void> {
  try {
    await pgClient`SELECT 1`;

    logger.info("PostgreSQL connection established");
  } catch (error) {
    logger.error({ err: error }, "PostgreSQL connection failed");

    throw error;
  }
}

// Close database connections
export async function closeDatabaseConnection(): Promise<void> {
  try {
    await pgClient.end({ timeout: 5 });

    logger.info("PostgreSQL connection closed");
  } catch (error) {
    logger.error({ err: error }, "Failed to close PostgreSQL connection");

    throw error;
  }
}
