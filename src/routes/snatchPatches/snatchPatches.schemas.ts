import z from "zod";

export const createNewSnatchPatchBodySchema = z.object({
  points: z.array(z.array(z.coerce.number()).length(2)),
  arenaCode: z.string().length(6),
});
export type CreateNewSnatchPatchBody = z.infer<typeof createNewSnatchPatchBodySchema>;
