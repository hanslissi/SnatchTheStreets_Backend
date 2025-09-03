export type FindContenderIdInput = {
  userId: number;
  arenaCode: string;
};

export type SnatchArenaContenderRecord = {
  user_id: number;
  snatch_arena_code: string;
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
