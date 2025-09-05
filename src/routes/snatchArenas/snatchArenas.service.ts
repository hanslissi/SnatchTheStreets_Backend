import { CreateSnatchArenaContenderInput } from "../../db/snatchArenaContenders/snatchArenaContenders.types";
import { CreateSnatchArenaInput } from "../../db/snatchArenas/snatchArenas.types";
import { randomHexColor } from "../../util/colorUtils";
import { DatabaseError } from "pg";
import { AppError, AppErrorType } from "../../types/errors";
import {
  createSnatchArenaContender,
  findContenderId,
  findContendersByArenaCode,
} from "../../db/snatchArenaContenders/snatchArenaContenders.queries";
import { UserRecord } from "../../db/users/users.types";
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

    throw new AppError(AppErrorType.DATABASE_ERROR, `Database operation failed`);
  } finally {
    dbClient.release();
  }
};

export const getSnatchArenas = async (loggedInUser: UserRecord) => {
  try {
    // All snatch arenas means only the ones the user can actually see => the joined ones
    return await SnatchArenaDB.findJoinedSnatchArenas(loggedInUser.id);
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
    const contenderId = await findContenderId({ userId: loggedInUser.id, arenaCode });

    if (contenderId === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `User with id ${loggedInUser.id} is not a contender in arena with code ${arenaCode}`,
        "Contender"
      );
    }

    const arena = SnatchArenaDB.findSnatchArenaByCode(arenaCode);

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

export const getSnatchArenaContenders = async (loggedInUser: UserRecord, arenaCode: string) => {
  try {
    // check if user is contender in arena (no permission to see otherwise)
    const contenderId = await findContenderId({ userId: loggedInUser.id, arenaCode });

    if (contenderId === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `User with id ${loggedInUser.id} is not a contender in arena with code ${arenaCode}`,
        "Contender"
      );
    }

    return await findContendersByArenaCode(arenaCode);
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
