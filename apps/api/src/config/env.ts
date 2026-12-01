import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

// Load .env from the monorepo root first, then fall back to apps/api/.env if present
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CORS_ORIGIN: z.string().min(1).default("http://localhost:3000"),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "Invalid backend environment variables:",
    parsedEnv.error.flatten().fieldErrors
  );
  throw new Error("Backend environment configuration validation failed.");
}

export const env = parsedEnv.data;
export type Env = z.infer<typeof envSchema>;
