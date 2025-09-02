import {
  CreateSnatchArenaContenderInput,
  CreateSnatchArenaInput,
  SnatchArenaInsertResult,
  SnatchArenaRecord,
} from "./snatchArena.types";
import { PoolClient } from "pg";
import db from "../db";

export const findSnatchArenaByCode = async (code: string, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());
  try {
    const arenaResult = await db.query<SnatchArenaRecord>(
      `SELECT arena_code, title, created_by_user_id, created_at, started_at, ended_at 
       FROM snatch_arenas 
       WHERE arena_code = $1`,
      [code]
    );
    return arenaResult.rows[0] ? arenaResult.rows[0] : null;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

export const createSnatchArena = async (
  arenaData: CreateSnatchArenaInput,
  dbClient?: PoolClient
) => {
  const client = dbClient ?? (await db.connect());
  const { title, createdByUserId, startedAt } = arenaData;

  try {
    const insertResult = await db.query<SnatchArenaInsertResult>(
      `INSERT INTO snatch_arenas (title, created_by_user_id, started_at, created_at)
       VALUES ($1, $2, $3, current_timestamp)
       RETURNING arena_code`,
      [title, createdByUserId, startedAt]
    );

    return insertResult.rows[0].arena_code;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

export const createSnatchArenaContender = async (
  contenderData: CreateSnatchArenaContenderInput,
  dbClient?: PoolClient
) => {
  const client = dbClient ?? (await db.connect());
  const { userId, snatchArenaCode, color } = contenderData;

  try {
    await db.query(
      `INSERT INTO snatch_arena_contenders (user_id, snatch_arena_code, color, joined_at)
       VALUES ($1, $2, $3, current_timestamp)`,
      [userId, snatchArenaCode, color]
    );
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};
