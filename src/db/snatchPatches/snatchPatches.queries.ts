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
      `SELECT id, contender_id, snatch_time, patch_geometry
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
  const { contenderId, lineString } = snatchPatchData;

  try {
    const insertResult = await client.query<CreateSnatchPatchInsertResult>(
      `INSERT INTO snatch_patches (contender_id, patch_geometry, snatch_time)
       VALUES ($1, ST_POLYGON($2, 4326), current_timestamp)
       RETURNING id`,
      [contenderId, lineString]
    );
    return insertResult.rows[0].id;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};
