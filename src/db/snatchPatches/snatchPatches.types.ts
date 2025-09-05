import { GeoJSONPolygon } from "../../types/geoSchemas";

export type SnatchPatchRecordRaw = {
  id: number;
  contender_id: number;
  snatch_time: Date;
  patch_geometry: string;
};

export type SnatchPatchRecord = {
  id: number;
  contender_id: number;
  snatch_time: Date;
  patch_geometry: GeoJSONPolygon;
};

export type CreateSnatchPatchInput = {
  contenderId: number;
  patchGeometry: GeoJSONPolygon;
};
