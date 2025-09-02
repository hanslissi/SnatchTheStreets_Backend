import z from "zod";

export const checkAuthHeadersSchema = z.object({
  authorization: z.string(),
});

export type CheckAuthHeaders = z.infer<typeof checkAuthHeadersSchema>;
