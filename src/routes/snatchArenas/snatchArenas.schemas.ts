import z from "zod";

export const getSingleSnatchArenaParamsSchema = z.object({
  arenaCode: z.string().length(6),
});
export type GetSingleSnatchArenaParams = z.infer<typeof getSingleSnatchArenaParamsSchema>;

export const createNewSnatchArenaBodySchema = z.object({
  title: z.string(),
  startedAt: z.coerce.date().optional(),
});
export type CreateNewSnatchArenaBody = z.infer<typeof createNewSnatchArenaBodySchema>;

export const getAllSnatchArenaContendersParamsSchema = z.object({
  arenaCode: z.string().length(6),
});
export type GetAllSnatchArenaContendersParams = z.infer<
  typeof getAllSnatchArenaContendersParamsSchema
>;

export const joinExistingSnatchArenaParamsSchema = z.strictObject({
  arenaCode: z.string().length(6),
});
export type JoinExistingSnatchArenaParams = z.infer<typeof joinExistingSnatchArenaParamsSchema>;

export const joinExistingSnatchArenaBodySchema = z
  .object({
    color: z.string().optional(),
  })
  .default({});
export type JoinExistingSnatchArenaBody = z.infer<typeof joinExistingSnatchArenaBodySchema>;
