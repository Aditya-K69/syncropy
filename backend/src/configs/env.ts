import { configDotenv } from "dotenv";
import { resolve } from "node:path";
import { z } from "zod";

configDotenv({
  path: resolve(process.cwd(), "../.env"),
});

const envSchema = z.object({
  // Application
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().min(1).max(65535).default(6969),

  CORS_ORIGIN: z
    .string()
    .default("http://localhost:3000")
    .transform((value) => value.split(",").map((origin) => origin.trim())),

  // Logging
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),

  JWT_SECRET: z.string().min(32),

  ACCESS_TOKEN_EXPIRES_IN: z.string().default("15m"),

  REFRESH_TOKEN_EXPIRES_IN_DAYS: z.coerce.number().int().positive().default(7),

  MUSIC_LIBRARY_PATH: z
    .string()
    .trim()
    .min(1, "MUSIC_LIBRARY_PATH cannot be empty")
    .transform((value) => resolve(value)),
  // PostgreSQL
  POSTGRES_HOST: z.string().min(1).default("localhost"),
  POSTGRES_PORT: z.coerce.number().int().min(1).max(65535).default(5432),
  POSTGRES_DB: z.string().min(1),
  POSTGRES_USER: z.string().min(1),
  POSTGRES_PASSWORD: z.string().min(1),

  // Valkey
  VALKEY_HOST: z.string().min(1).default("localhost"),
  VALKEY_PORT: z.coerce.number().int().min(1).max(65535).default(6379),
  VALKEY_PASSWORD: z.string().default(""),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "Invalid environment configuration:",
    z.treeifyError(parsed.error),
  );

  process.exit(1);
}

const config = parsed.data;

// PostgreSQL URL
const postgresUrl = new URL("postgresql://localhost");

postgresUrl.hostname = config.POSTGRES_HOST;
postgresUrl.port = String(config.POSTGRES_PORT);
postgresUrl.username = config.POSTGRES_USER;
postgresUrl.password = config.POSTGRES_PASSWORD;
postgresUrl.pathname = `/${config.POSTGRES_DB}`;

// Valkey URL
const valkeyUrl = new URL("redis://localhost");

valkeyUrl.hostname = config.VALKEY_HOST;
valkeyUrl.port = String(config.VALKEY_PORT);

if (config.VALKEY_PASSWORD) {
  valkeyUrl.password = config.VALKEY_PASSWORD;
}

export const env = Object.freeze({
  ...config,
  DATABASE_URL: postgresUrl.toString(),
  VALKEY_URL: valkeyUrl.toString(),
});

export type Env = typeof env;
