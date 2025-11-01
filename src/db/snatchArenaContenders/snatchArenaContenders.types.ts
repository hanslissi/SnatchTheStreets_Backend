import { UserRecord } from "../users/users.types";

export type SelectContenderIdInput = {
  readonly userId: number;
  readonly arenaCode: string;
};

export type ContenderRecord = {
  readonly id: number;
  readonly user_id: number;
  readonly snatch_arena_code: string;
  readonly color: string;
  readonly joined_at: Date;
  readonly left_at: Date | null;
};

export type ContenderUserRecord = ContenderRecord &
  Pick<UserRecord, "username" | "profile_picture_url">;

export type InsertContenderInput = {
  userId: number;
  arenaCode: string;
  color: string;
};

export type UpdateEnemiesTerritoriesInput = {
  contenderId: number;
  arenaCode: string;
};
