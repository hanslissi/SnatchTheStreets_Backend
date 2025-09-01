import z from "zod";

export const googleExchangeTokenQuerySchema = z.union([
  z.object({ code: z.string(), error: z.undefined().optional() }),
  z.object({ error: z.string(), code: z.undefined().optional() }),
]);