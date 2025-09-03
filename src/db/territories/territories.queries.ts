import { CreateTerritoryInput, UpdateEnemiesTerritoriesInput } from "./territories.types";
import { PoolClient } from "pg";
import db from "../db";

export const createTerritory = async (
  territoryData: CreateTerritoryInput,
  dbClient?: PoolClient
) => {
  const client = dbClient ?? (await db.connect());
  const { userId, arenaCode } = territoryData;

  try {
    await client.query(
      `INSERT INTO territories (user_id, snatch_arena_code)
       VALUES ($1, $2)`,
      [userId, arenaCode]
    );
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

/**
 * Update the territory for user that adds to their territory (force multipolygon since inevitably this will happen anyways)
 * can be done only with providing snatchPatchId, since patches are already linked to single arena => linked to single territory
 */
export const updateTerritoryAddSnatchPatch = async (
  snatchPatchId: number,
  dbClient?: PoolClient
) => {
  const client = dbClient ?? (await db.connect());

  try {
    await client.query(
      `UPDATE territories as t
       SET territory_geometry = ST_MULTI (
        COALESCE(
          ST_UNION (
              t.territory_geometry,
              p.patch_geometry
          ),
          p.patch_geometry
        )
       )
       FROM (
          SELECT sp.user_id, sp.snatch_arena_code, sp.patch_geometry
          FROM snatch_patches as sp
          WHERE sp.id = $1
       ) as p
       WHERE t.user_id = p.user_id
             AND t.snatch_arena_code = p.snatch_arena_code`,
      [snatchPatchId]
    );
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

/**
 * Update all territories of other users (enemies) by subtracting the territory of a specific user (force multi)
 * @param updateData userId = the specific user that 'attacks' all others, arenaCode = the specific arena where it takes place
 */
export const updateEnemiesTerritories = async (
  updateData: UpdateEnemiesTerritoriesInput,
  dbClient?: PoolClient
) => {
  const client = dbClient ?? (await db.connect());
  const { userId, arenaCode } = updateData;

  try {
    await client.query(
      `UPDATE territories AS t
       SET territory_geometry = ST_Multi (
          ST_Difference (
              t.territory_geometry,
              to_subtract_t.territory_geometry
          )
       )
       FROM territories AS to_subtract_t
       WHERE t.snatch_arena_code = to_subtract_t.snatch_arena_code
          AND to_subtract_t.user_id = $1
          AND t.user_id <> $1
          AND t.snatch_arena_code = $2`,
      [userId, arenaCode]
    );
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};
