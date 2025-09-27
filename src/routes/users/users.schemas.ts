import z from "zod";

export const getUserParamsSchema = z.object({
  userId: z.coerce.number().int(),
});
export type GetUserParams = z.infer<typeof getUserParamsSchema>;
