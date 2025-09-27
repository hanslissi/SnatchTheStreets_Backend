import { AppError, AppErrorType } from "../../types/errors";
import { selectUserById } from "../../db/users/users.queries";
import { DatabaseError } from "pg";

export const getUserById = async (userId: number) => {
  try {
    const user = await selectUserById(userId);

    if (user === null) {
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `User with id ${userId} not found`,
        "User"
      );
    }

    return user;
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
