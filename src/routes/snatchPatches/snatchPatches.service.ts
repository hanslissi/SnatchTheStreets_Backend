import {
  findContenderId,
  updateEnemiesTerritories,
  updateTerritoryAddSnatchPatch,
} from "../../db/snatchArenaContenders/snatchArenaContenders.queries";
import { AppError, AppErrorType } from "../../types/errors";
import { CreateSnatchPatchInput } from "../../db/snatchPatches/snatchPatches.types";
import * as SnatchPatchDB from "../../db/snatchPatches/snatchPatches.queries";
import { DatabaseError } from "pg";
import db from "../../db/db";

export const createSnatchPatch = async (userId: number, arenaCode: string, lineString: string) => {
  const dbClient = await db.connect();

  try {
    await dbClient.query("BEGIN");
    // get contenderId from user
    const contenderId = await findContenderId({ userId, arenaCode }, dbClient);

    if (contenderId === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `User with id ${userId} is not a contender in arena with code ${arenaCode}`,
        "SnatchArenaContenders"
      );
    }

    // create new snatchpatch for the posting contender
    const patchId = await SnatchPatchDB.createSnatchPatch({ contenderId, lineString }, dbClient);

    // union this new patch to the posting contender's territory
    await updateTerritoryAddSnatchPatch(patchId, dbClient);

    // subtract the posting contender's territory from all other contenders
    await updateEnemiesTerritories({ contenderId, arenaCode }, dbClient);

    // send back the created patch
    const createdPatch = await SnatchPatchDB.findSnatchPatchById(patchId, dbClient);

    await dbClient.query("COMMIT");
    return createdPatch;
  } catch (error) {
    await dbClient.query("ROLLBACK");

    if (error instanceof AppError) {
      throw error;
    }

    if (error instanceof DatabaseError) {
      // Custom db error arenaCode invalid
      if (error.code === "S4002") {
        throw new AppError(
          AppErrorType.DATABASE_NOT_FOUND,
          `Referenced resource doesn't exist: ${error.detail}`,
          "SnatchArena"
        );
      }

      // Custom db error contender not in arena
      if (error.code === "S4003") {
        throw new AppError(
          AppErrorType.DATABASE_NOT_FOUND,
          `Referenced resource doesn't exist: ${error.detail}`,
          "Contender"
        );
      }

      // PostgreSQL foreign key violation
      if (error.code === "23503") {
        throw new AppError(
          AppErrorType.DATABASE_NOT_FOUND,
          `Referenced resource doesn't exist: ${error.detail}`
        );
      }

      if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
        throw new AppError(AppErrorType.DATABASE_ERROR, "Database connection failed");
      }
    }
    console.log(error);

    throw new AppError(AppErrorType.DATABASE_ERROR, `Database operation failed`);
  } finally {
    dbClient.release();
  }
};
