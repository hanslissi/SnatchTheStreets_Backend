import { PoolClient } from "pg";
import { InsertTerritoryOwnerInput, TerritoryOwnerRecord } from "./territoryOwners.types";
import { withDbClient } from "../utils/withDbClient";

export const insertTerritoryOwners = async (
  ownersData: InsertTerritoryOwnerInput,
  dbClient?: PoolClient
) => {
  return await withDbClient(dbClient, async (client) => {
    const { territoryId, arenaCode, contenderOwnerIds } = ownersData;
    const valuePlaceholders = contenderOwnerIds.map((_, idx) => `($1, $2, $${3 + idx})`).join(", ");
    const insertQueryString = `INSERT INTO territory_owners (territory_id, snatch_arena_code, contender_id) 
      VALUES ${valuePlaceholders}
      RETURNING *;`;

    const insertResult = await client.query<TerritoryOwnerRecord>(insertQueryString, [
      territoryId,
      arenaCode,
      ...contenderOwnerIds,
    ]);

    return insertResult.rows;
  });
};
