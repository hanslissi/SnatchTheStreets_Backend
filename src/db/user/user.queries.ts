import { CreateUserDTO } from "../../dto/userDto";
import db from "../db";
import { UserInsertResult, UserRecord } from "./user.types";

export const findUserByGoogleId = async (googleId: string) => {
  const userResult = await db.query<UserRecord>(
    `SELECT id, google_id, email, username, profile_picture_url, created_at, last_active_at 
     FROM users 
     WHERE google_id = $1`,
    [googleId]
  );
  return userResult.rows[0] ? userResult.rows[0] : null;
};

export const findUserById = async (userId: number) => {
  const userResult = await db.query<UserRecord>(
    `SELECT id, google_id, email, username, profile_picture_url, created_at, last_active_at 
     FROM users 
     WHERE id = $1`,
    [userId]
  );
  return userResult.rows[0] ? userResult.rows[0] : null;
};

export const createUser = async (userData: CreateUserDTO) => {
  const { googleId, email, name, pictureUrl } = userData;

  const insertResult = await db.query<UserInsertResult>(
    `INSERT INTO users (google_id, email, username, profile_picture_url, created_at, last_active_at) 
     VALUES ($1, $2, $3, $4, current_timestamp, current_timestamp) 
     RETURNING id`,
    [googleId, email, name, pictureUrl]
  );

  return insertResult.rows[0].id;
};

export const updateLastActive = async (userId: number) => {
  await db.query(
    `UPDATE users 
     SET last_active_at = current_timestamp 
     WHERE id = $1`,
    [userId]
  );
};
