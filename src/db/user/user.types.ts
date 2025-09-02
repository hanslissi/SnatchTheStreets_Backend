export type CreateUserInput = {
  googleId: string;
  email: string;
  name: string;
  pictureUrl: string;
};

export type UserRecord = {
  id: number;
  google_id: string;
  email: string;
  username: string;
  profile_picture_url?: string;
  created_at: Date;
  last_active_at: Date;
};

export type UserInsertResult = {
  id: number;
};
