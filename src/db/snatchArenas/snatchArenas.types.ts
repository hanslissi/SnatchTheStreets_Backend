import { SnatchArenaContenderRecord } from "../snatchArenaContenders/snatchArenaContenders.types";

export type SnatchArenaRecord = {
  arena_code: string;
  title: string;
  created_by_user_id: number;
  created_at: Date;
  started_at?: Date;
  ended_at?: Date;
};

export type CreateSnatchArenaInput = {
  title: string;
  createdByUserId: number;
  startedAt?: Date;
};
