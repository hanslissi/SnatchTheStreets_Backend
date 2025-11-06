import { geoJSONPolygonSchema } from "../../types/geoSchemas";
import z from "zod";

export const handleCreatePatchBodySchema = z.object({
  patchGeometry: geoJSONPolygonSchema,
  arenaCode: z.string().length(6),
  contenderCoOwnerIds: z.number().array(),
});
export type CreateNewPatchBody = z.infer<typeof handleCreatePatchBodySchema>;
