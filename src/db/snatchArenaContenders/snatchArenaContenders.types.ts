import { GeoJSONMultiPolygon } from "../../types/geoSchemas";

export type FindContenderIdInput = {
  userId: number;
  arenaCode: string;
};

export type SnatchArenaContenderRecordRaw = {
  id: number;
  user_id: number;
  snatch_arena_code: string;
  color: string;
  territory_geometry: string;
  joined_at: Date;
  left_at?: Date;
};

export type SnatchArenaContenderRecord = {
  id: number;
  user_id: number;
  snatch_arena_code: string;
  color: string;
  territory_geometry: GeoJSONMultiPolygon;
  joined_at: Date;
  left_at?: Date;
};

export type CreateSnatchArenaContenderInput = {
  userId: number;
  arenaCode: string;
  color: string;
};

export type UpdateEnemiesTerritoriesInput = {
  contenderId: number;
  arenaCode: string;
};
