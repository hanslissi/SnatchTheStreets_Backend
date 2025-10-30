import { ParsedGeoJSON } from "../../util/geojsonUtils";
import { UserRecord } from "../users/users.types";

export type SelectContenderIdInput = {
  userId: number;
  arenaCode: string;
};

export type ContenderRecordRaw = {
  id: number;
  user_id: number;
  snatch_arena_code: string;
  color: string;
  joined_at: Date;
  left_at: Date | null;
  territory_geometry: string | null;
};

export type ContenderRecordGeoJSONRaw = {
  id: number;
  user_id: number;
  snatch_arena_code: string;
  color: string;
  joined_at: Date;
  left_at: Date | null;
  territory_geometry_geojson_str: string | null;
};

export type ContenderRecordGeoJSON = ParsedGeoJSON<
  ContenderRecordGeoJSONRaw,
  "territory_geometry_geojson_str",
  "territory_geometry_geojson",
  "multipolygon"
>;

export type ContenderUserRecordRaw = ContenderRecordGeoJSONRaw &
  Pick<UserRecord, "username" | "profile_picture_url">;

export type ContenderUserRecord = ParsedGeoJSON<
  ContenderUserRecordRaw,
  "territory_geometry_geojson_str",
  "territory_geometry_geojson",
  "multipolygon"
>;

export type InsertContenderInput = {
  userId: number;
  arenaCode: string;
  color: string;
};

export type UpdateEnemiesTerritoriesInput = {
  contenderId: number;
  arenaCode: string;
};
