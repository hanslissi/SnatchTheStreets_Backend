import {
  updateEnemiesTerritories,
  updateTerritoryAddSnatchPatch,
} from "../../db/territories/territories.queries";
import { AppError, AppErrorType } from "../../types/errors";
import { CreateSnatchPatchInput } from "../../db/snatchPatches/snatchPatches.types";
import * as SnatchPatchDB from "../../db/snatchPatches/snatchPatches.queries";
import db from "../../db/db";
import { DatabaseError } from "pg";

export const createSnatchPatch = async (snatchPatchData: CreateSnatchPatchInput) => {
  const dbClient = await db.connect();
  const { userId, arenaCode } = snatchPatchData;

  try {
    await dbClient.query("BEGIN");

    // create new snatchpatch for the posting contender
    const patchId = await SnatchPatchDB.createSnatchPatch(snatchPatchData, dbClient);

    // union this new patch to the posting contender's territory
    await updateTerritoryAddSnatchPatch(patchId, dbClient);

    // subtract the posting contender's territory from all other contenders
    await updateEnemiesTerritories({ userId, arenaCode }, dbClient);

    // send back the created patch
    const createdPatch = await SnatchPatchDB.findSnatchPatchById(patchId, dbClient);

    await dbClient.query("COMMIT");
    return createdPatch;
  } catch (error) {
    await dbClient.query("ROLLBACK");

    if (error instanceof DatabaseError) {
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
