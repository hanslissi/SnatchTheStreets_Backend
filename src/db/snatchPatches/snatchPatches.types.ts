import { GeoJSONPolygon } from "../../types/geoSchemas";
import { ParsedGeoJSON } from "../../util/geojsonUtils";

export type PatchRecordGeoJSONRaw = {
  readonly id: number;
  readonly added_by_contender_id: number;
  readonly territory_id: number;
  readonly snatch_arena_code: string;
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
  addedByContenderId: number;
  arenaCode: string;
  territoryId: number;
  patchGeometry: GeoJSONPolygon;
};
