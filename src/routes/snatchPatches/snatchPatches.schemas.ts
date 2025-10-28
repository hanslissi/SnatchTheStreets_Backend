import { geoJSONPolygonSchema } from "../../types/geoSchemas";
import z from "zod";

export const handleCreatePatchBodySchema = z.object({
  patchGeometry: geoJSONPolygonSchema,
  arenaCode: z.string().length(6),
});
export type CreateNewPatchBody = z.infer<typeof handleCreatePatchBodySchema>;
