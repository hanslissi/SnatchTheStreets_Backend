import type {
  InsertPatchInput,
  PatchRecordGeoJSON,
  PatchRecordGeoJSONRaw,
} from "./snatchPatches.types";
import type { PoolClient } from "pg";
import { parseGeoJSONField } from "../../util/geojsonUtils";
import { withDbClient } from "../utils/withDbClient";

export const selectPatchById = async (id: number, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    const patchResult = await client.query<PatchRecordGeoJSONRaw>(
      `SELECT id, added_by_contender_id, snatch_arena_code, territory_id, snatch_time, ST_AsGeoJSON(patch_geometry) as patch_geometry_geojson_str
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
  });
};

export const insertPatch = async (patchData: InsertPatchInput, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    const { addedByContenderId, arenaCode, territoryId, patchGeometry } = patchData;

    const insertResult = await client.query<PatchRecordGeoJSONRaw>(
      `INSERT INTO snatch_patches (added_by_contender_id, snatch_arena_code, territory_id, patch_geometry, snatch_time)
       VALUES ($1, $2, $3, ST_SetSRID(ST_Buffer(ST_MakeValid(ST_GeomFromGeoJSON($4), 'method=structure'), 0.0003), 4326), current_timestamp)
       RETURNING id, added_by_contender_id, snatch_arena_code, territory_id, snatch_time, ST_AsGeoJSON(patch_geometry) as patch_geometry_geojson_str`,
      [addedByContenderId, arenaCode, territoryId, JSON.stringify(patchGeometry)]
    );

    return parseGeoJSONField(
      insertResult.rows,
      "patch_geometry_geojson_str",
      "patch_geometry_geojson",
      "polygon"
    )[0] as PatchRecordGeoJSON;
  });
};
