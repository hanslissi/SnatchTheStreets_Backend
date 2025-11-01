import type { InsertUserInput, UserRecord } from "./users.types";
import type { PoolClient } from "pg";
import { withDbClient } from "../utils/withDbClient";

export const selectUserByGoogleId = async (googleId: string, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    const userResult = await client.query<UserRecord>(
      `SELECT id, google_id, email, username, profile_picture_url, created_at, last_active_at 
       FROM users 
       WHERE google_id = $1`,
      [googleId]
    );
    return userResult.rows[0] ? userResult.rows[0] : null;
  });
};

export const selectUserById = async (userId: number, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    const userResult = await client.query<UserRecord>(
      `SELECT id, google_id, email, username, profile_picture_url, created_at, last_active_at 
       FROM users 
       WHERE id = $1`,
      [userId]
    );
    return userResult.rows[0] ? userResult.rows[0] : null;
  });
};

export const insertUser = async (userData: InsertUserInput, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    const { googleId, email, name, pictureUrl } = userData;
    const insertResult = await client.query<UserRecord>(
      `INSERT INTO users (google_id, email, username, profile_picture_url, created_at, last_active_at) 
         VALUES ($1, $2, $3, $4, current_timestamp, current_timestamp) 
         RETURNING *`,
      [googleId, email, name, pictureUrl]
    );
    return insertResult.rows[0];
  });
};

export const updateLastActive = async (userId: number, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    await client.query(
      `UPDATE users 
       SET last_active_at = current_timestamp 
       WHERE id = $1`,
      [userId]
    );
  });
};
