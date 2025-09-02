import { DatabaseError } from "pg";
import { createUser, findUserByGoogleId, updateLastActive } from "../../db/user/user.queries";
import { AppError, AppErrorType } from "../../types/errors";
import { CreateUserInput } from "../../db/user/user.types";

/**
 * Finds id of user of the user data given or creates it, if it doesn't yet exist
 * @param userData the user data
 * @returns the internal user id of the user (new id if created, existing one if exists)
 * @throws {AppError} if database operations fail
 */
export const findOrCreateUser = async (userData: CreateUserInput): Promise<number> => {
  try {
    // Try to find existing user
    const user = await findUserByGoogleId(userData.googleId);

    if (user !== null) {
      try {
        updateLastActive(user.id);
      } catch (updateError) {
        // It's not that big of a deal to have this update fail if it does
        console.warn("Failed to update last_active_at:", updateError);
      }

      return user.id;
    }

    // Otherwise reate new user
    return await createUser(userData);
  } catch (error) {
    if (error instanceof DatabaseError) {
      // PostgreSQL unique violation
      if (error.code === "23505") {
        throw new AppError(
          AppErrorType.DATABASE_ERROR,
          `Duplicate user data: ${error.detail}`
        );
      }

      if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
        throw new AppError(
          AppErrorType.DATABASE_ERROR,
          "Database connection failed"
        );
      }
    }

    throw new AppError(
      AppErrorType.DATABASE_ERROR,
      `Database operation failed`
    );
  }
};
