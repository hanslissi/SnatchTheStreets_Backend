import {
  InsertSnatchArenaContenderInput,
  SelectContenderIdInput,
  SnatchArenaContenderRecord,
  SnatchArenaContenderRecordRaw,
  UpdateEnemiesTerritoriesInput,
} from "./snatchArenaContenders.types";
import { Pool, PoolClient } from "pg";
import db from "../db";
import { parseRawContenders } from "./snatchArenaContenders.utils";

export const selectContenderId = async (data: SelectContenderIdInput, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());
  const { userId, arenaCode } = data;

  try {
    const contenderResult = await client.query<{ id: number }>(
      `SELECT id
       FROM snatch_arena_contenders
       WHERE user_id = $1 AND snatch_arena_code = $2`,
      [userId, arenaCode]
    );
    return contenderResult.rows[0] ? contenderResult.rows[0].id : null;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

export const selectContendersByArenaCode = async (arenaCode: string, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());

  try {
    const contenderResult = await client.query<SnatchArenaContenderRecordRaw>(
      `SELECT c.id, c.user_id, c.snatch_arena_code, c.color, c.joined_at, c.left_at, ST_AsGeoJSON(c.territory_geometry) as territory_geometry, u.username, u.profile_picture_url, ST_AREA(territory_geometry::geography) as territory_area
       FROM snatch_arena_contenders as c
       INNER JOIN users as u ON c.user_id = u.id
       WHERE c.snatch_arena_code = $1`,
      [arenaCode]
    );

    return parseRawContenders(contenderResult.rows);
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

export const insertSnatchArenaContender = async (
  contenderData: InsertSnatchArenaContenderInput,
  dbClient?: PoolClient
) => {
  const client = dbClient ?? (await db.connect());
  const { userId, arenaCode, color } = contenderData;

  try {
    const insertResult = await client.query<SnatchArenaContenderRecordRaw>(
      `INSERT INTO snatch_arena_contenders (user_id, snatch_arena_code, color, joined_at)
       VALUES ($1, $2, $3, current_timestamp)
       RETURNING *`,
      [userId, arenaCode, color]
    );

    return parseRawContenders(insertResult.rows)[0];
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

/**
 * Update the territory for the contender that adds to their territory
 * (force multipolygon since inevitably this will happen anyways)
 * can be done only with providing patchId, since patches are already linked to a single contender => single territory
 */
export const updateTerritoryAddSnatchPatch = async (patchId: number, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());

  try {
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
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

/**
 * Update all territories of other contenders (enemies) by subtracting the territory of a given contender (force multi)
 * @param updateData contenderId = the given contender that 'attacks' all others, arenaCode = the specific arena where it takes place
 */
export const updateEnemiesTerritories = async (
  updateData: UpdateEnemiesTerritoriesInput,
  dbClient?: PoolClient
) => {
  const client = dbClient ?? (await db.connect());
  const { contenderId, arenaCode } = updateData;

  try {
    // custom plpgsql function that raises exception when contender or area wasn't found
    await client.query(`SELECT subtract_territory($1, $2)`, [contenderId, arenaCode]);
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};
