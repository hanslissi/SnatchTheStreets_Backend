import {
  CreateSnatchPatchInput,
  CreateSnatchPatchInsertResult,
  SnatchPatchRecord,
} from "./snatchPatches.types";
import { PoolClient } from "pg";
import db from "../db";

export const findSnatchPatchById = async (id: number, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());
  try {
    const patchResult = await client.query<SnatchPatchRecord>(
      `SELECT id, user_id, snatch_arena_code, snatch_time, patch_geometry
       FROM snatch_patches
       WHERE id = $1`,
      [id]
    );
    return patchResult.rows[0] ? patchResult.rows[0] : null;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

export const createSnatchPatch = async (
  snatchPatchData: CreateSnatchPatchInput,
  dbClient?: PoolClient
) => {
  const client = dbClient ?? (await db.connect());
  const { userId, arenaCode, lineString } = snatchPatchData;

  try {
    const insertResult = await client.query<CreateSnatchPatchInsertResult>(
      `INSERT INTO snatch_patches (user_id, snatch_arena_code, patch_geometry, snatch_time)
       VALUES ($1, $2, ST_POLYGON($3, 4326), current_timestamp)
       RETURNING id`,
      [userId, arenaCode, lineString]
    );
    return insertResult.rows[0].id;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};
