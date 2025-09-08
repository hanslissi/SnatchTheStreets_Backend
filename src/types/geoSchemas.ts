import { z } from "zod";

export const pointSchema = z.tuple([z.number(), z.number()]);
export type Point = z.infer<typeof pointSchema>;

export const geoJSONPolygonSchema = z.object({
  type: z.literal("Polygon"),
  coordinates: z.array(z.array(pointSchema)),
});
export type GeoJSONPolygon = z.infer<typeof geoJSONPolygonSchema>;

export const geoJSONMultiPolygonSchema = z.object({
  type: z.literal("MultiPolygon"),
  coordinates: z.array(z.array(pointSchema)),
});
export type GeoJSONMultiPolygon = z.infer<typeof geoJSONMultiPolygonSchema>;
