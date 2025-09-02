import { CreateUserInput, UserInsertResult, UserRecord } from "./user.types";
import { PoolClient } from "pg";
import db from "../db";

export const findUserByGoogleId = async (googleId: string, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());
  try {
    const userResult = await client.query<UserRecord>(
      `SELECT id, google_id, email, username, profile_picture_url, created_at, last_active_at 
       FROM users 
       WHERE google_id = $1`,
      [googleId]
    );
    return userResult.rows[0] ? userResult.rows[0] : null;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

export const findUserById = async (userId: number, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());
  try {
    const userResult = await client.query<UserRecord>(
      `SELECT id, google_id, email, username, profile_picture_url, created_at, last_active_at 
       FROM users 
       WHERE id = $1`,
      [userId]
    );
    return userResult.rows[0] ? userResult.rows[0] : null;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

export const createUser = async (userData: CreateUserInput, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());
  const { googleId, email, name, pictureUrl } = userData;

  try {
    const insertResult = await client.query<UserInsertResult>(
      `INSERT INTO users (google_id, email, username, profile_picture_url, created_at, last_active_at) 
       VALUES ($1, $2, $3, $4, current_timestamp, current_timestamp) 
       RETURNING id`,
      [googleId, email, name, pictureUrl]
    );
    return insertResult.rows[0].id;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

export const updateLastActive = async (userId: number, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());
  try {
    await client.query(
      `UPDATE users 
       SET last_active_at = current_timestamp 
       WHERE id = $1`,
      [userId]
    );
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};
