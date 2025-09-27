import {
  CreateSnatchPatchInput,
  SnatchPatchRecord,
  SnatchPatchRecordRaw,
} from "./snatchPatches.types";
import { PoolClient } from "pg";
import db from "../db";

export const selectSnatchPatchById = async (id: number, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());
  try {
    const patchResult = await client.query<SnatchPatchRecordRaw>(
      `SELECT id, contender_id, snatch_time, ST_AsGeoJSON(patch_geometry) as patch_geometry
       FROM snatch_patches
       WHERE id = $1`,
      [id]
    );

    const parsedPatchResult = patchResult.rows.map(
      (p) =>
        ({
          ...p,
          patch_geometry: JSON.parse(p.patch_geometry),
        } as SnatchPatchRecord)
    );

    return parsedPatchResult[0] ? parsedPatchResult[0] : null;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

export const insertSnatchPatch = async (
  snatchPatchData: CreateSnatchPatchInput,
  dbClient?: PoolClient
) => {
  const client = dbClient ?? (await db.connect());
  const { contenderId, patchGeometry } = snatchPatchData;

  try {
    const insertResult = await client.query<{ id: number }>(
      `INSERT INTO snatch_patches (contender_id, patch_geometry, snatch_time)
       VALUES ($1, ST_SetSRID(ST_BUFFER(ST_GeomFromGeoJSON($2), 0.0003), 4326), current_timestamp)
       RETURNING id`,
      [contenderId, JSON.stringify(patchGeometry)]
    );
    return insertResult.rows[0].id;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};
