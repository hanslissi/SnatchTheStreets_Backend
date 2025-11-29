import type {
  InsertContenderInput,
  SelectContenderIdInput,
  ContenderUserRecord,
  ContenderRecord,
} from "./snatchArenaContenders.types";
import type { PoolClient } from "pg";
import { withDbClient } from "../utils/withDbClient";

export const selectContenderId = async (data: SelectContenderIdInput, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    const { userId, arenaCode } = data;

    const contenderResult = await client.query<{ id: number }>(
      `SELECT id
       FROM snatch_arena_contenders
       WHERE user_id = $1 AND snatch_arena_code = $2`,
      [userId, arenaCode]
    );
    return contenderResult.rows[0] ? contenderResult.rows[0].id : null;
  });
};

export const selectContendersByArenaCode = async (arenaCode: string, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    const contenderResult = await client.query<ContenderUserRecord>(
      `SELECT c.id, c.user_id, c.snatch_arena_code, c.color, c.joined_at, c.left_at, u.username, u.profile_picture_url
       FROM snatch_arena_contenders as c
       INNER JOIN users as u ON c.user_id = u.id
       WHERE c.snatch_arena_code = $1`,
      [arenaCode]
    );

    return contenderResult.rows;
  });
};

export const insertArenaContender = async (
  contenderData: InsertContenderInput,
  dbClient?: PoolClient
) => {
  return await withDbClient(dbClient, async (client) => {
    const { userId, arenaCode, color } = contenderData;

    const insertResult = await client.query<ContenderRecord>(
      `INSERT INTO snatch_arena_contenders (user_id, snatch_arena_code, color, joined_at)
       VALUES ($1, $2, $3, current_timestamp)
       RETURNING *`,
      [userId, arenaCode, color]
    );

    return insertResult.rows[0];
  });
};
