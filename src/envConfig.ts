import { z } from "zod";

const envSchema = z.object({
  APP_PORT: z.coerce.number().int(),
  BACKEND_BASE_URL: z.url(),
  UPLOADS_PATH: z.string(),
  GOOGLE_CLIENT_ID: z.string(),
  GOOGLE_CLIENT_SECRET: z.string(),
  JWT_SECRET: z.string(),
  FRONTEND_BASE_URL: z.url(),
  NODE_ENV: z.enum(["development", "production"]),
  POSTGRES_DB_APP_USER: z.string(),
  POSTGRES_DB_APP_PASSWORD: z.string(),
  POSTGRES_DB_APP_HOST: z.string(),
  POSTGRES_DB_APP_PORT: z.coerce.number(),
  POSTGRES_DB_APP_DB_NAME: z.string(),
  POSTGRES_DB_APP_MIGRATOR_USER: z.string(),
  POSTGRES_DB_APP_MIGRATOR_PASSWORD: z.string()
});

export const config = envSchema.parse(process.env);
