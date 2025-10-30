import { GeoJSONPolygon } from "../../types/geoSchemas";
import { ParsedGeoJSON } from "../../util/geojsonUtils";

export type PatchRecordRaw = {
  id: number;
  contender_id: number;
  snatch_time: Date;
  patch_geometry: string;
};

export type PatchRecordGeoJSONRaw = {
  id: number;
  contender_id: number;
  snatch_time: Date;
  patch_geometry_geojson_str: string;
};

export type PatchRecordGeoJSON = ParsedGeoJSON<
  PatchRecordGeoJSONRaw,
  "patch_geometry_geojson_str",
  "patch_geometry_geojson",
  "polygon"
>;

export type CreatePatchInput = {
  contenderId: number;
  patchGeometry: GeoJSONPolygon;
};
