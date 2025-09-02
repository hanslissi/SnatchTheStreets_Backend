import z from "zod";

export const createSnatchArenaBodySchema = z.object({
  title: z.string(),
  startedAt: z.coerce.date().optional()
});
export type CreateSnatchArenaBody = z.infer<typeof createSnatchArenaBodySchema>;
