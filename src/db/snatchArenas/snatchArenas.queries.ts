import { InsertSnatchArenaInput, SnatchArenaRecord } from "./snatchArenas.types";
import { PoolClient } from "pg";
import db from "../db";

export const selectSnatchArenaByCode = async (code: string, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());
  try {
    const arenaResult = await client.query<SnatchArenaRecord>(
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

export const selectJoinedSnatchArenas = async (userId: number, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());

  try {
    const arenasResult = await client.query<SnatchArenaRecord>(
      `SELECT a.arena_code, a.title, a.created_by_user_id, a.created_at, a.started_at, a.ended_at
       FROM snatch_arenas as a
       INNER JOIN snatch_arena_contenders as c ON c.snatch_arena_code = a.arena_code
       WHERE c.user_id = $1`,
      [userId]
    );
    return arenasResult.rows;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

export const insertSnatchArena = async (
  arenaData: InsertSnatchArenaInput,
  dbClient?: PoolClient
) => {
  const client = dbClient ?? (await db.connect());
  const { title, createdByUserId, startedAt } = arenaData;

  try {
    const insertResult = await client.query<{ arena_code: string }>(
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
