export type GoogleUserData = {
  id: string;
  email: string;
  name: string;
  picture_url: string;
}

export type UserRecord = {
  id: number;
  google_id: string;
  email: string;
  username: string;
  created_at: Date;
  last_active_at: Date;
}

export type JWTPayload = {
  userId: number;
}