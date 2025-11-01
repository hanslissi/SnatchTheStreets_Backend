import type {
  InsertContenderInput,
  SelectContenderIdInput,
  UpdateEnemiesTerritoriesInput,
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

/**
 * Update the territory for the contender that adds to their territory
 * (force multipolygon since inevitably this will happen anyways)
 * can be done only with providing patchId, since patches are already linked to a single contender => single territory
 */
export const updateTerritoryAddPatch = async (patchId: number, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    await client.query(
      `UPDATE snatch_arena_contenders as c
       SET territory_geometry = ST_MULTI (
        COALESCE(
          ST_UNION (c.territory_geometry, p.patch_geometry),
          p.patch_geometry
        )
       )
       FROM snatch_patches AS p
       WHERE p.id = $1
         AND c.id = p.contender_id`,
      [patchId]
    );
  });
};

/**
 * Update all territories of other contenders (enemies) by subtracting the territory of a given contender (force multi)
 * @param updateData contenderId = the given contender that 'attacks' all others, arenaCode = the specific arena where it takes place
 */
export const updateEnemiesTerritories = async (
  updateData: UpdateEnemiesTerritoriesInput,
  dbClient?: PoolClient
) => {
  return await withDbClient(dbClient, async (client) => {
    const { contenderId, arenaCode } = updateData;
    await client.query(`SELECT subtract_territory($1, $2)`, [contenderId, arenaCode]);
  });
};
