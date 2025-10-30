import {
  CreatePatchInput,
  PatchRecordGeoJSON,
  PatchRecordGeoJSONRaw,
  PatchRecordRaw,
} from "./snatchPatches.types";
import { PoolClient } from "pg";
import db from "../db";
import { parseGeoJSONField } from "../../util/geojsonUtils";

export const selectPatchById = async (id: number, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());
  try {
    const patchResult = await client.query<PatchRecordGeoJSONRaw>(
      `SELECT id, contender_id, snatch_time, ST_AsGeoJSON(patch_geometry) as patch_geometry_geojson_str
       FROM snatch_patches
       WHERE id = $1`,
      [id]
    );

    const parsedPatchResult = parseGeoJSONField(
      patchResult.rows,
      "patch_geometry_geojson_str",
      "patch_geometry_geojson",
      "polygon"
    ) as PatchRecordGeoJSON[];

    return parsedPatchResult[0] ? parsedPatchResult[0] : null;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};

export const insertPatch = async (patchData: CreatePatchInput, dbClient?: PoolClient) => {
  const client = dbClient ?? (await db.connect());
  const { contenderId, patchGeometry } = patchData;

  try {
    const insertResult = await client.query<PatchRecordGeoJSONRaw>(
      `INSERT INTO snatch_patches (contender_id, patch_geometry, snatch_time)
       VALUES ($1, ST_SetSRID(ST_BUFFER(ST_GeomFromGeoJSON($2), 0.0003), 4326), current_timestamp)
       RETURNING id, contender_id, snatch_time, ST_AsGeoJSON(patch_geometry) as patch_geometry_geojson_str`,
      [contenderId, JSON.stringify(patchGeometry)]
    );

    return parseGeoJSONField(
      insertResult.rows,
      "patch_geometry_geojson_str",
      "patch_geometry_geojson",
      "polygon"
    )[0] as PatchRecordGeoJSON;
  } finally {
    if (!dbClient) {
      // immediately release it if we created a new one
      client.release();
    }
  }
};
