import z from "zod";

export const googleExchangeTokenQuerySchema = z.union([
  z.object({ code: z.string(), error: z.undefined().optional() }),
  z.object({ error: z.string(), code: z.undefined().optional() }),
]);

// export const googleExchangeTokenQuerySchema = z.object({
//   code: z.coerce.number()
// })

export type GoogleExchangeTokenQuery = z.infer<typeof googleExchangeTokenQuerySchema>;