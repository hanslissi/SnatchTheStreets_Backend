import z from "zod";

export const getSnatchArenaParamsSchema = z.object({
  arenaCode: z.string().length(6),
});
export type GetSnatchArenaParams = z.infer<typeof getSnatchArenaParamsSchema>;

export const createSnatchArenaBodySchema = z.object({
  title: z.string(),
  startedAt: z.coerce.date().optional(),
});
export type CreateSnatchArenaBody = z.infer<typeof createSnatchArenaBodySchema>;

export const getAllSnatchArenaContendersParamsSchema = z.object({
  arenaCode: z.string().length(6),
});
export type GetAllSnatchArenaContendersParams = z.infer<
  typeof getAllSnatchArenaContendersParamsSchema
>;

export const joinSnatchArenaParamsSchema = z.strictObject({
  arenaCode: z.string().length(6),
});
export type JoinSnatchArenaParams = z.infer<typeof joinSnatchArenaParamsSchema>;

export const joinSnatchArenaBodySchema = z
  .object({
    color: z.string().optional(),
  })
  .default({});
export type JoinSnatchArenaBody = z.infer<typeof joinSnatchArenaBodySchema>;
