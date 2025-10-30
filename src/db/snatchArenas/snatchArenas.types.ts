export type ArenaRecord = {
  arena_code: string;
  title: string;
  created_by_user_id: number;
  created_at: Date;
  started_at: Date | null;
  ended_at: Date | null;
};

export type InsertArenaInput = {
  title: string;
  createdByUserId: number;
  startedAt?: Date;
};
