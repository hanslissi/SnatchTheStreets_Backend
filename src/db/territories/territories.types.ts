import { GeoJSONMultiPolygon, GeoJSONPolygon } from "../../types/geoSchemas";
import { ParsedGeoJSON } from "../../util/geojsonUtils";
import { ContenderRecord } from "../snatchArenaContenders/snatchArenaContenders.types";

export type TerritoryRecordGeoJSONRaw = {
  readonly id: number;
  readonly snatch_arena_code: string;
  readonly territory_geometry_geojson_str: string;
};

export type TerritoryRecordGeoJSON = ParsedGeoJSON<
  TerritoryRecordGeoJSONRaw,
  "territory_geometry_geojson_str",
  "territory_geometry_geojson",
  "multipolygon"
>;

export type TerritoryWithOwnersRecordGeoJSONRaw = {
  readonly id: number;
  readonly snatch_arena_code: string;
  readonly territory_geometry_geojson_str: string;
  readonly contender_co_owner_ids: Pick<ContenderRecord, "id">[];
};

export type TerritoryWithOwnersRecordGeoJSON = ParsedGeoJSON<
  TerritoryWithOwnersRecordGeoJSONRaw,
  "territory_geometry_geojson_str",
  "territory_geometry_geojson",
  "multipolygon"
>;

export type SelectByExactOwnersData = {
  arenaCode: string;
  contenderOwnerIds: number[];
}

export type InsertTerritoryInput = {
  arenaCode: string;
  territoryGeometry: GeoJSONPolygon | GeoJSONMultiPolygon;
};
