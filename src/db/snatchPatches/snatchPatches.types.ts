import { GeoJSONPolygon } from "../../types/geoSchemas";
import { ParsedGeoJSON } from "../../util/geojsonUtils";

export type PatchRecordRaw = {
  readonly id: number;
  readonly contender_id: number;
  readonly snatch_time: Date;
  readonly patch_geometry: string;
};

export type PatchRecordGeoJSONRaw = {
  readonly id: number;
  readonly contender_id: number;
  readonly snatch_time: Date;
  readonly patch_geometry_geojson_str: string;
};

export type PatchRecordGeoJSON = ParsedGeoJSON<
  PatchRecordGeoJSONRaw,
  "patch_geometry_geojson_str",
  "patch_geometry_geojson",
  "polygon"
>;

export type InsertPatchInput = {
  contenderId: number;
  patchGeometry: GeoJSONPolygon;
};
