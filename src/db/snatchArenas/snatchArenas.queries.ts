import type { InsertArenaInput, ArenaRecord } from "./snatchArenas.types";
import type { PoolClient } from "pg";
import { withDbClient } from "../utils/withDbClient";

export const selectArenaByCode = async (code: string, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    const arenaResult = await client.query<ArenaRecord>(
      `SELECT arena_code, title, created_by_user_id, created_at, started_at, ended_at 
       FROM snatch_arenas 
       WHERE arena_code = $1`,
      [code]
    );
    return arenaResult.rows[0] ? arenaResult.rows[0] : null;
  });
};

export const selectJoinedArenas = async (userId: number, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    const arenasResult = await client.query<ArenaRecord>(
      `SELECT a.arena_code, a.title, a.created_by_user_id, a.created_at, a.started_at, a.ended_at
       FROM snatch_arenas as a
       INNER JOIN snatch_arena_contenders as c ON c.snatch_arena_code = a.arena_code
       WHERE c.user_id = $1`,
      [userId]
    );
    return arenasResult.rows;
  });
};

export const insertArena = async (arenaData: InsertArenaInput, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    const { title, createdByUserId, startedAt } = arenaData;
    const insertResult = await client.query<ArenaRecord>(
      `INSERT INTO snatch_arenas (title, created_by_user_id, started_at, created_at)
         VALUES ($1, $2, $3, current_timestamp)
         RETURNING *`,
      [title, createdByUserId, startedAt]
    );

    return insertResult.rows[0];
  });
};
