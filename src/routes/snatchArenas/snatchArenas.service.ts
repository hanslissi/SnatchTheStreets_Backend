import { CreateSnatchArenaContenderInput } from "../../db/snatchArenaContenders/snatchArenaContenders.types";
import { CreateSnatchArenaInput } from "../../db/snatchArenas/snatchArenas.types";
import { randomHexColor } from "../../util/colorUtils";
import { DatabaseError } from "pg";
import { AppError, AppErrorType } from "../../types/errors";
import { createSnatchArenaContender } from "../../db/snatchArenaContenders/snatchArenaContenders.queries";
import * as SnatchArenaDB from "../../db/snatchArenas/snatchArenas.queries";
import db from "../../db/db";

/**
 * Creates a new SnatchArena and adds the creator as a contender
 * @param arenaData the arena data necessary to create one
 * @returns the newly created arena resource
 * @throws {AppError} if database operations fail
 */
export const createSnatchArena = async (arenaData: CreateSnatchArenaInput) => {
  const dbClient = await db.connect();
  try {
    await dbClient.query("BEGIN");

    // Create snatch arena with the logged in user as the creator
    const arenaCode = await SnatchArenaDB.createSnatchArena(arenaData, dbClient);

    // Add the creator as a contender to the arena
    await createSnatchArenaContender(
      {
        userId: arenaData.createdByUserId,
        arenaCode,
        color: randomHexColor(),
      },
      dbClient
    );

    // Send back the created arena
    const createdArena = await SnatchArenaDB.findSnatchArenaByCode(arenaCode, dbClient);

    await dbClient.query("COMMIT");
    return createdArena;
  } catch (error) {
    await dbClient.query("ROLLBACK");
    if (error instanceof DatabaseError) {
      // PostgreSQL unique violation
      if (error.code === "23505") {
        throw new AppError(AppErrorType.DATABASE_DUPLICATE, `Duplicate data: ${error.detail}`);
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

export const joinSnatchArena = async (arenaContenderData: CreateSnatchArenaContenderInput) => {
  try {
    // Add the user as a contender to the arena
    await createSnatchArenaContender(arenaContenderData);
  } catch (error) {
    if (error instanceof DatabaseError) {
      // PostgreSQL unique violation
      if (error.code === "23505") {
        throw new AppError(AppErrorType.DATABASE_DUPLICATE, `Duplicate data: ${error.detail}`);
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

    throw new AppError(AppErrorType.DATABASE_ERROR, `Database operation failed`);
  }
};
