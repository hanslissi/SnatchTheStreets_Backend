import {
  AppError,
  AppErrorType,
  mapDBError,
  ResourceType,
  unexpectedError,
} from "../../types/errors";
import { selectUserById } from "../../db/users/users.queries";

/**
 * Get user by user id
 * @param userId
 * @returns the user resource
 * @throws {AppError} db errors
 * DATABASE_NOT_FOUND:USER: if the user does not exist
 */
export const getUserById = async (userId: number) => {
  try {
    const user = await selectUserById(userId);

    if (user === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `User with id ${userId} not found`,
        null,
        ResourceType.USER
      );
    }

    return user;
  } catch (error) {
    if (error instanceof AppError) throw error;

    const dbAppError = mapDBError(error);
    if (dbAppError) throw dbAppError;

    throw unexpectedError(error);
  }
};
