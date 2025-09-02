import z from "zod";

export const checkAuthCookiesSchema = z.object({
  auth_token: z.string(),
});

export type CheckAuthCookies = z.infer<typeof checkAuthCookiesSchema>;
