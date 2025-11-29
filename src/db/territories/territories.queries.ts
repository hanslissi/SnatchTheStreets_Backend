import { PoolClient } from "pg";
import type {
  InsertTerritoryInput,
  SelectByExactOwnersData,
  TerritoryRecordGeoJSON,
  TerritoryRecordGeoJSONRaw,
  TerritoryWithOwnersRecordGeoJSON,
  TerritoryWithOwnersRecordGeoJSONRaw,
} from "./territories.types";
import { withDbClient } from "../utils/withDbClient";
import { parseGeoJSONField } from "../../util/geojsonUtils";

export const insertTerritory = async (
  territoryData: InsertTerritoryInput,
  dbClient?: PoolClient
) => {
  return await withDbClient(dbClient, async (client) => {
    const { arenaCode, territoryGeometry } = territoryData;

    const insertResult = await client.query<TerritoryRecordGeoJSONRaw>(
      `INSERT INTO territories (snatch_arena_code, territory_geometry) 
      VALUES ($1, ST_SetSRID(ST_Multi(ST_MakeValid(ST_GeomFromGeoJSON($2), 'method=structure')), 4326))
      RETURNING id, snatch_arena_code, ST_AsGeoJSON(territory_geometry) as territory_geometry_geojson_str`,
      [arenaCode, JSON.stringify(territoryGeometry)]
    );

    return parseGeoJSONField(
      insertResult.rows,
      "territory_geometry_geojson_str",
      "territory_geometry_geojson",
      "multipolygon"
    )[0] as TerritoryRecordGeoJSON;
  });
};

export const selectTerritoriesByArenaCode = async (arenaCode: string, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    const territoriesResult = await client.query<TerritoryWithOwnersRecordGeoJSONRaw>(
      `SELECT t.id, t.snatch_arena_code, ST_AsGeoJSON(t.territory_geometry) as territory_geometry_geojson_str, array_agg(terrOw.contender_id) as contender_co_owner_ids
      FROM territories as t
      INNER JOIN territory_owners as terrOw ON terrOw.territory_id = t.id
      WHERE t.snatch_arena_code = $1
      GROUP BY t.id;`,
      [arenaCode]
    );

    return parseGeoJSONField(
      territoriesResult.rows,
      "territory_geometry_geojson_str",
      "territory_geometry_geojson",
      "multipolygon"
    ) as TerritoryWithOwnersRecordGeoJSON[];
  });
};

export const selectTerritoryByExactOwners = async (
  data: SelectByExactOwnersData,
  dbClient?: PoolClient
) => {
  return await withDbClient(dbClient, async (client) => {
    const { arenaCode, contenderOwnerIds } = data;
    const sortedOwnerIds = [...contenderOwnerIds].sort();

    const territoriesResult = await client.query<TerritoryWithOwnersRecordGeoJSONRaw>(
      `SELECT t.id, t.snatch_arena_code, ST_AsGeoJSON(t.territory_geometry) as territory_geometry_geojson_str, array_agg(terrOw.contender_id) as contender_co_owner_ids
      FROM territories as t
      INNER JOIN territory_owners as terrOw ON terrOw.territory_id = t.id
      WHERE t.snatch_arena_code = $1
      GROUP BY t.id
      HAVING array_agg(terrOw.contender_id ORDER BY terrOw.contender_id) = $2;`,
      [arenaCode, sortedOwnerIds]
    );

    const parsedTerritoriesResult = parseGeoJSONField(
      territoriesResult.rows,
      "territory_geometry_geojson_str",
      "territory_geometry_geojson",
      "multipolygon"
    ) as TerritoryWithOwnersRecordGeoJSON[];

    return parsedTerritoriesResult[0] ? parsedTerritoriesResult[0] : null;
  });
};

/**
 * Update the territory with a given patch
 * (force multipolygon since inevitably this will happen anyways)
 * can be done only with providing patchId, since patches are already linked to a single territory
 */
export const updateTerritoryAddPatch = async (patchId: number, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    await client.query(
      `UPDATE territories as t
       SET territory_geometry = ST_MULTI (
        COALESCE(
          ST_UNION (t.territory_geometry, p.patch_geometry),
          p.patch_geometry
        )
       )
       FROM snatch_patches AS p
       WHERE p.id = $1
         AND t.id = p.territory_id`,
      [patchId]
    );
  });
};

/**
 * Update all other territories (enemies) by subtracting the given territory (within the same arena)
 * @param territoryId the territory that will be subtracted from all others
 */
export const updateEnemiesTerritories = async (territoriId: number, dbClient?: PoolClient) => {
  return await withDbClient(dbClient, async (client) => {
    await client.query(
      `UPDATE territories AS t
      SET territory_geometry = ST_MULTI (
        ST_DIFFERENCE (
          t.territory_geometry,
          to_subtract_t.territory_geometry
        )
      )
      FROM territories AS to_subtract_t
      WHERE to_subtract_t.id = $1
      AND t.id <> to_subtract_t.id
      AND t.snatch_arena_code = to_subtract_t.snatch_arena_code;`,
      [territoriId]
    );
  });
};
