import z from "zod";

export const createArenaBodySchema = z.object({
  title: z.string(),
  startedAt: z.coerce.date().optional(),
});
export type CreateArenaBody = z.infer<typeof createArenaBodySchema>;

export const getArenaParamsSchema = z.object({
  arenaCode: z.string().length(6),
});
export type GetArenaParams = z.infer<typeof getArenaParamsSchema>;

export const getArenaContendersParamsSchema = z.object({
  arenaCode: z.string().length(6),
});
export type GetArenaContendersParams = z.infer<typeof getArenaContendersParamsSchema>;

export const getTerritoriesParamsSchema = z.object({
  arenaCode: z.string().length(6),
});
export type GetTerritoriesParams = z.infer<typeof getTerritoriesParamsSchema>;

export const joinArenaParamsSchema = z.strictObject({
  arenaCode: z.string().length(6),
});
export type JoinArenaParams = z.infer<typeof joinArenaParamsSchema>;

export const joinArenaBodySchema = z
  .object({
    color: z.string().optional(),
  })
  .default({});
export type JoinArenaBody = z.infer<typeof joinArenaBodySchema>;
