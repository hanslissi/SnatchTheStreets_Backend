export type InsertUserInput = {
  googleId: string;
  email: string;
  name: string;
  pictureUrl: string;
};

export type UserRecord = {
  readonly id: number;
  readonly google_id: string;
  readonly email: string;
  readonly username: string;
  readonly profile_picture_url?: string;
  readonly created_at: Date;
  readonly last_active_at: Date;
};
