
// Snatch Arena
export type SnatchArenaRecord = {
  arena_code: string,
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
}

export type SnatchArenaInsertResult = {
  arena_code: string;
}

// Snatch Arena Contenders
export type SnatchArenaContenderRecord = {
  user_id: number;
  snatch_arena_code: string;
  joined_at: Date,
  left_at?: Date,
}

export type CreateSnatchArenaContenderInput = {
  userId: number;
  snatchArenaCode: string;
  color: string;
}