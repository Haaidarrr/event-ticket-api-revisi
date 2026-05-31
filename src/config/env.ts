import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string(),
  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string().default("7d"),
  PORT: z.string().default("3000"),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("ada yang salah di .env:", result.error.format());
  process.exit(1);
}

export const env = result.data;
