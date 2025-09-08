import z from "zod";

export const jwtPayloadSchema = z.strictObject({
  userId: z.coerce.number().int(),
  iat: z.coerce.number().int(),
  exp: z.coerce.number().int(),
});

export type JWTPayloadOutput = z.infer<typeof jwtPayloadSchema>;

export type JWTPayloadInput = {
  userId: number;
};
