import z from "zod";

export const getSingleUserParamsSchema = z.object({
  userId: z.coerce.number().int(),
});
export type GetSingleUserParams = z.infer<typeof getSingleUserParamsSchema>;
