import { DatabaseError } from "pg";
import { insertUser, selectUserByGoogleId, updateLastActive } from "../../db/users/users.queries";
import { AppError, AppErrorType } from "../../types/errors";
import { InsertUserInput } from "../../db/users/users.types";
import db from "../../db/db";

/**
 * Finds id of user of the user data given or creates it, if it doesn't yet exist
 * @param userData the user data
 * @returns the internal user id of the user (new id if created, existing one if exists)
 * @throws {AppError} if database operations fail
 */
export const getOrCreateUser = async (userData: InsertUserInput): Promise<number> => {
  const dbClient = await db.connect();
  try {
    await dbClient.query("BEGIN");

    // Try to find existing user
    const user = await selectUserByGoogleId(userData.googleId, dbClient);

    if (user !== null) {
      try {
        await updateLastActive(user.id, dbClient);
      } catch (updateError) {
        // It's not that big of a deal to have this update fail if it does
        console.warn("Failed to update last_active_at:", updateError);
      }

      await dbClient.query("COMMIT");
      return user.id;
    }

    // Otherwise create new user
    const createdUserId = await insertUser(userData, dbClient);

    await dbClient.query("COMMIT");
    return createdUserId;
  } catch (error) {
    await dbClient.query("ROLLBACK");
    if (error instanceof DatabaseError) {
      // PostgreSQL unique violation
      if (error.code === "23505") {
        throw new AppError(AppErrorType.DATABASE_ERROR, `Duplicate user data: ${error.detail}`);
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
