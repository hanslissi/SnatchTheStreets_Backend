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
});

export const config = envSchema.parse(process.env);
