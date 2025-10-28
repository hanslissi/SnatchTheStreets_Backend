export type ArenaRecord = {
  arena_code: string;
  title: string;
  created_by_user_id: number;
  created_at: Date;
  started_at?: Date;
  ended_at?: Date;
};

export type InsertArenaInput = {
  title: string;
  createdByUserId: number;
  startedAt?: Date;
};
