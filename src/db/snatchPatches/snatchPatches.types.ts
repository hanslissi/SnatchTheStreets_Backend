import { GeoJSONPolygon } from "../../types/geoSchemas";

export type PatchRecordRaw = {
  id: number;
  contender_id: number;
  snatch_time: Date;
  patch_geometry: string;
};

export type PatchRecord = {
  id: number;
  contender_id: number;
  snatch_time: Date;
  patch_geometry: GeoJSONPolygon;
};

export type CreatePatchInput = {
  contenderId: number;
  patchGeometry: GeoJSONPolygon;
};
