import { selectContenderId } from "../../db/snatchArenaContenders/snatchArenaContenders.queries";
import {
  AppError,
  AppErrorType,
  mapDBError,
  ResourceType,
  unexpectedError,
} from "../../types/errors";
import { insertPatch } from "../../db/snatchPatches/snatchPatches.queries";
import type { GeoJSONMultiPolygon, GeoJSONPolygon } from "../../types/geoSchemas";
import db from "../../db/db";
import {
  insertTerritory,
  selectTerritoryByExactOwners,
  updateEnemiesTerritories,
  updateTerritoryAddPatch,
} from "../../db/territories/territories.queries";
import { insertTerritoryOwners } from "../../db/territoryOwners/territoryOwners.queries";
import { PoolClient } from "pg";

/**
 * Create a snatch patch and add it to the territory of the user, then update the other contenders territories
 * @param userId
 * @param arenaCode
 * @param patchGeometry
 * @param contenderCoOwnerIds ids of contenders who co-own this patch
 * @returns the newly created snatch patch resource
 * @throws {AppError} db errors
 * DATABASE_NOT_FOUND:CONTENDER: if the user is not a contender. (also if arena doesnt exist)
 */
export const createPatch = async (
  userId: number,
  arenaCode: string,
  patchGeometry: GeoJSONPolygon,
  contenderCoOwnerIds: number[]
) => {
  const dbClient = await db.connect();

  try {
    await dbClient.query("BEGIN");
    // get contenderId from user
    const contenderId = await selectContenderId({ userId, arenaCode }, dbClient);

    if (contenderId === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `User with id ${userId} is not a contender in arena with code ${arenaCode}`,
        null,
        ResourceType.CONTENDER
      );
    }

    // create territory or get existing one
    const { created, territoryId } = await createOrGetTerritory(
      arenaCode,
      [...new Set([contenderId, ...contenderCoOwnerIds])], // dedup if contender is present already
      patchGeometry,
      dbClient
    );
    
    // create new snatchpatch for the posting contender
    const createdPatch = await insertPatch(
      { addedByContenderId: contenderId, arenaCode, territoryId, patchGeometry },
      dbClient
    );
    
    // union this new patch to the posting contender's territory, only if territory existed before
    if (!created) {
      await updateTerritoryAddPatch(createdPatch.id, dbClient);
    }

    // subtract the updated territory from all other contenders
    await updateEnemiesTerritories(territoryId, dbClient);

    await dbClient.query("COMMIT");
    return createdPatch;
  } catch (error) {
    await dbClient.query("ROLLBACK");
    if (error instanceof AppError) throw error;

    const dbAppError = mapDBError(error);
    if (dbAppError) throw dbAppError;

    throw unexpectedError(error);
  } finally {
    dbClient.release();
  }
};

const createOrGetTerritory = async (
  arenaCode: string,
  contenderOwnerIds: number[],
  territoryGeometry: GeoJSONPolygon | GeoJSONMultiPolygon,
  dbClient: PoolClient
): Promise<{ created: boolean; territoryId: number }> => {
  const existingTerritory = await selectTerritoryByExactOwners(
    { arenaCode, contenderOwnerIds },
    dbClient
  );

  if (existingTerritory) {
    return {
      created: false,
      territoryId: existingTerritory.id,
    };
  }

  // Create new territory with all owners if none yet exists for these exact owners
  const createdTerritory = await insertTerritory({ arenaCode, territoryGeometry }, dbClient);
  await insertTerritoryOwners(
    { arenaCode, contenderOwnerIds, territoryId: createdTerritory.id },
    dbClient
  );

  return {
    created: true,
    territoryId: createdTerritory.id,
  };
};
