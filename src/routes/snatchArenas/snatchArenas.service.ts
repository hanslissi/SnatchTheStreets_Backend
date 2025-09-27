import { InsertSnatchArenaContenderInput } from "../../db/snatchArenaContenders/snatchArenaContenders.types";
import { InsertSnatchArenaInput } from "../../db/snatchArenas/snatchArenas.types";
import { randomHexColor } from "../../util/colorUtils";
import { DatabaseError } from "pg";
import { AppError, AppErrorType } from "../../types/errors";
import {
  insertSnatchArenaContender,
  selectContenderId,
  selectContendersByArenaCode,
} from "../../db/snatchArenaContenders/snatchArenaContenders.queries";
import { UserRecord } from "../../db/users/users.types";
import {
  insertSnatchArena,
  selectJoinedSnatchArenas,
  selectSnatchArenaByCode,
} from "../../db/snatchArenas/snatchArenas.queries";
import db from "../../db/db";

/**
 * Creates a new SnatchArena and adds the creator as a contender
 * @param arenaData the arena data necessary to create one
 * @returns the newly created arena resource
 * @throws {AppError} if database operations fail
 */
export const createSnatchArena = async (arenaData: InsertSnatchArenaInput) => {
  const dbClient = await db.connect();
  try {
    await dbClient.query("BEGIN");

    // Create snatch arena with the logged in user as the creator
    const arenaCode = await insertSnatchArena(arenaData, dbClient);

    // Add the creator as a contender to the arena
    await insertSnatchArenaContender(
      {
        userId: arenaData.createdByUserId,
        arenaCode,
        color: randomHexColor(),
      },
      dbClient
    );

    // Send back the created arena
    const createdArena = await selectSnatchArenaByCode(arenaCode, dbClient);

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

    throw new AppError(AppErrorType.DATABASE_ERROR, `Database operation failed`);
  } finally {
    dbClient.release();
  }
};

export const getAllSnatchArenas = async (loggedInUser: UserRecord) => {
  try {
    // All snatch arenas means only the ones the user can actually see => the joined ones
    return await selectJoinedSnatchArenas(loggedInUser.id);
  } catch (error) {
    if (error instanceof DatabaseError) {
      if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
        throw new AppError(AppErrorType.DATABASE_ERROR, "Database connection failed");
      }
    }

    throw new AppError(AppErrorType.DATABASE_ERROR, `Database operation failed`);
  }
};

export const getSnatchArena = async (loggedInUser: UserRecord, arenaCode: string) => {
  try {
    // check if user is contender in arena (no permission to see otherwise)
    const contenderId = await selectContenderId({ userId: loggedInUser.id, arenaCode });

    if (contenderId === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `User with id ${loggedInUser.id} is not a contender in arena with code ${arenaCode}`,
        "Contender"
      );
    }

    const arena = selectSnatchArenaByCode(arenaCode);

    if (arena === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `Arena with code ${arenaCode} not found`,
        "SnatchArena"
      );
    }

    return arena;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error instanceof DatabaseError) {
      if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
        throw new AppError(AppErrorType.DATABASE_ERROR, "Database connection failed");
      }
    }

    throw new AppError(AppErrorType.DATABASE_ERROR, `Database operation failed`);
  }
};

export const getSnatchArenaContenders = async (
  loggedInUser: UserRecord,
  arenaCode: string
) => {
  try {
    // check if user is contender in arena (no permission to see otherwise)
    const contenderId = await selectContenderId({ userId: loggedInUser.id, arenaCode });

    if (contenderId === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `User with id ${loggedInUser.id} is not a contender in arena with code ${arenaCode}`,
        "Contender"
      );
    }

    return await selectContendersByArenaCode(arenaCode);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error instanceof DatabaseError) {
      if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
        throw new AppError(AppErrorType.DATABASE_ERROR, "Database connection failed");
      }
    }

    throw new AppError(AppErrorType.DATABASE_ERROR, `Database operation failed`);
  }
};

/**
 * Join an arana => user gets added to contenders
 * @param arenaContenderData  userId = user that wants to join, arenaCode = arena to join, color = color of the contender
 */
export const joinSnatchArena = async (arenaContenderData: InsertSnatchArenaContenderInput) => {
  try {
    // Add the user as a contender to the arena
    await insertSnatchArenaContender(arenaContenderData);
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
