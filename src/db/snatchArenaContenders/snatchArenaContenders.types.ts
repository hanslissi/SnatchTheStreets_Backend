import { GeoJSONMultiPolygon } from "../../types/geoSchemas";

export type SelectContenderIdInput = {
  userId: number;
  arenaCode: string;
};

export type ContenderRecordRaw = {
  id: number;
  user_id: number;
  snatch_arena_code: string;
  color: string;
  territory_geometry: string;
  joined_at: Date;
  left_at?: Date;
  username: string;
  profile_picture_url: string;
  territory_area: number;
};

export type ContenderRecord = {
  id: number;
  user_id: number;
  snatch_arena_code: string;
  color: string;
  territory_geometry: GeoJSONMultiPolygon;
  joined_at: Date;
  left_at?: Date;
  username: string;
  profile_picture_url: string;
  territory_area: number;
};

export type InsertContenderInput = {
  userId: number;
  arenaCode: string;
  color: string;
};

export type UpdateEnemiesTerritoriesInput = {
  contenderId: number;
  arenaCode: string;
};
