import z from "zod";

export const jwtPayloadSchema = z.strictObject({
  userId: z.number(),
  iat: z.number(),
  exp: z.number()
});

export type JWTPayloadOutput = z.infer<typeof jwtPayloadSchema>;

export type JWTPayloadInput = {
  userId: number;
}