import { InsertSnatchArenaContenderInput } from "../../db/snatchArenaContenders/snatchArenaContenders.types";
import { InsertSnatchArenaInput } from "../../db/snatchArenas/snatchArenas.types";
import { randomHexColor } from "../../util/colorUtils";
import {
  AppError,
  AppErrorType,
  mapDBError,
  ResourceType,
  unexpectedError,
} from "../../types/errors";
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
 * @throws {AppError} db errors
 */
export const createSnatchArena = async (arenaData: InsertSnatchArenaInput) => {
  const dbClient = await db.connect();
  try {
    await dbClient.query("BEGIN");

    // Create snatch arena with the logged in user as the creator
    const createdArena = await insertSnatchArena(arenaData, dbClient);

    // Add the creator as a contender to the arena
    await insertSnatchArenaContender(
      {
        userId: arenaData.createdByUserId,
        arenaCode: createdArena.arena_code,
        color: randomHexColor(),
      },
      dbClient
    );

    await dbClient.query("COMMIT");
    return createdArena;
  } catch (error) {
    await dbClient.query("ROLLBACK");

    const dbAppError = mapDBError(error);
    if (dbAppError) throw dbAppError;

    throw unexpectedError(error);
  } finally {
    dbClient.release();
  }
};

/**
 * Get all snatch arenas visible to the user
 * @param loggedInUser user data of the logged in user making the request
 * @returns All snatch arenas means only the ones the user can actually see => the joined ones
 * @throws {AppError} db errors
 */
export const getAllSnatchArenas = async (loggedInUser: UserRecord) => {
  try {
    return await selectJoinedSnatchArenas(loggedInUser.id);
  } catch (error) {
    const dbAppError = mapDBError(error);
    if (dbAppError) throw dbAppError;

    throw unexpectedError(error);
  }
};

/**
 * Get a single snatch arena
 * @param loggedInUser user data of the logged in user making the request
 * @param arenaCode code of the arena
 * @returns the snatch arena if it is visible to the user
 * @throws {AppError} db errors
 * DATABASE_NOT_FOUND:CONTENDER: if the user is not a contender. (also if arena doesnt exist)
 * DATABASE_NOT_FOUND:ARENA: if arena doesnt exist (should not really happen cause if arena doesnt exist, user is not a contender anyways)
 */
export const getSnatchArena = async (loggedInUser: UserRecord, arenaCode: string) => {
  try {
    // check if user is contender in arena (no permission to see otherwise)
    const contenderId = await selectContenderId({ userId: loggedInUser.id, arenaCode });

    if (contenderId === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `User with id ${loggedInUser.id} is not a contender in arena with code ${arenaCode}`,
        null,
        ResourceType.CONTENDER
      );
    }

    const arena = await selectSnatchArenaByCode(arenaCode);

    if (arena === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `Arena with code ${arenaCode} not found`,
        null,
        ResourceType.ARENA
      );
    }

    return arena;
  } catch (error) {
    if (error instanceof AppError) throw error;

    const dbAppError = mapDBError(error);
    if (dbAppError) throw dbAppError;

    throw unexpectedError(error);
  }
};

/**
 * Get all contenders of an arena
 * @param loggedInUser user data of the logged in user making the request
 * @param arenaCode code of the arena
 * @returns the contenders if the arena is visible to the user
 * @throws {AppError} db errors
 * DATABASE_NOT_FOUND:CONTENDER: if the user is not a contender.
 */
export const getSnatchArenaContenders = async (loggedInUser: UserRecord, arenaCode: string) => {
  try {
    // check if user is contender in arena (no permission to see otherwise)
    const contenderId = await selectContenderId({ userId: loggedInUser.id, arenaCode });

    if (contenderId === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `User with id ${loggedInUser.id} is not a contender in arena with code ${arenaCode}`,
        null,
        ResourceType.CONTENDER
      );
    }

    return await selectContendersByArenaCode(arenaCode);
  } catch (error) {
    if (error instanceof AppError) throw error;

    const dbAppError = mapDBError(error);
    if (dbAppError) throw dbAppError;

    throw unexpectedError(error);
  }
};

/**
 * Join an arana => user gets added to contenders
 * @param arenaContenderData  userId = user that wants to join, arenaCode = arena to join, color = color of the contender
 * @returns the contenders if the arena is visible to the user
 * @throws {AppError} db errors
 */
export const joinSnatchArena = async (arenaContenderData: InsertSnatchArenaContenderInput) => {
  try {
    // Add the user as a contender to the arena
    return await insertSnatchArenaContender(arenaContenderData);
  } catch (error) {
    const dbAppError = mapDBError(error);
    if (dbAppError) throw dbAppError;

    throw unexpectedError(error);
  }
};
