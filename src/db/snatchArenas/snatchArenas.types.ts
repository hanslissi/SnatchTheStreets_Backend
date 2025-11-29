export type ArenaRecord = {
  readonly arena_code: string;
  readonly title: string;
  readonly created_by_user_id: number;
  readonly created_at: Date;
  readonly started_at: Date | null;
  readonly ended_at: Date | null;
};

export type InsertArenaInput = {
  title: string;
  createdByUserId: number;
  startedAt?: Date;
};
