import { geoJSONPolygonSchema } from "../../types/geoSchemas";
import z from "zod";

export const handleCreateSnatchPatchBodySchema = z.object({
  patchGeometry: geoJSONPolygonSchema,
  arenaCode: z.string().length(6),
});
export type CreateNewSnatchPatchBody = z.infer<typeof handleCreateSnatchPatchBodySchema>;
