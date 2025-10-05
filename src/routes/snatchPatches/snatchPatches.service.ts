import {
  selectContenderId,
  updateEnemiesTerritories,
  updateTerritoryAddSnatchPatch,
} from "../../db/snatchArenaContenders/snatchArenaContenders.queries";
import { AppError, AppErrorType, mapDBError, ResourceType, unexpectedError } from "../../types/errors";
import { insertSnatchPatch } from "../../db/snatchPatches/snatchPatches.queries";
import { GeoJSONPolygon } from "../../types/geoSchemas";
import db from "../../db/db";

/**
 * Create a snatch patch and add it to the territory of the user, then update the other contenders territories
 * @param userId
 * @param arenaCode
 * @param patchGeometry
 * @returns the newly created snatch patch resource
 * @throws {AppError} db errors
 * DATABASE_NOT_FOUND:CONTENDER: if the user is not a contender. (also if arena doesnt exist)
 */
export const createSnatchPatch = async (
  userId: number,
  arenaCode: string,
  patchGeometry: GeoJSONPolygon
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

    // create new snatchpatch for the posting contender
    const createdPatch = await insertSnatchPatch({ contenderId, patchGeometry }, dbClient);

    // union this new patch to the posting contender's territory
    await updateTerritoryAddSnatchPatch(createdPatch.id, dbClient);

    // subtract the posting contender's territory from all other contenders
    await updateEnemiesTerritories({ contenderId, arenaCode }, dbClient);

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
