import { DatabaseError } from "pg";

export enum ResourceType {
  RESOURCE = "Resource",
  USER = "User",
  ARENA = "SnatchArena",
  CONTENDER = "SnatchArenaContender",
  PATCH = "SnatchPatch",
}

export enum AppErrorType {
  AUTH_ERROR = "auth_error",
  DATABASE_ERROR = "db_error",
  DATABASE_DUPLICATE = "db_duplicate",
  DATABASE_NOT_FOUND = "db_not_found",
  NOT_FOUND = "not_found",
  UNEXPECTED_ERROR = "unexpected_error",
  INTERNAL_SERVER_ERROR = "internal_server_error",
}

export class AppError extends Error {
  constructor(
    public type: AppErrorType,
    public message: string,
    public srcError: unknown,
    public resourceTypeAffected: ResourceType = ResourceType.RESOURCE
  ) {
    super(message);
    this.name = "AppError";
    Object.setPrototypeOf(this, AppError.prototype); // ensures instanceof works
  }
}

export const unexpectedError = (srcError: unknown) => {
  return new AppError(AppErrorType.UNEXPECTED_ERROR, "Unexpected error occurred", srcError);
};

export const mapDBError = (error: unknown) => {
  if (!(error instanceof DatabaseError)) return null;

  switch (error.code) {
    case "S4002": // Custom db error snatch_arena not found
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `Referenced resource doesn't exist: ${error.detail}`,
        error,
        ResourceType.ARENA
      );
    case "S4003": // Custom db error snatch_arena_contender not in arena
      throw new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `Referenced resource doesn't exist: ${error.detail}`,
        error,
        ResourceType.CONTENDER
      );
    case "23505": // PostgreSQL unique violation
      return new AppError(AppErrorType.DATABASE_DUPLICATE, `Duplicate data: ${error.detail}`, error);
    case "23503": // PostgreSQL foreign key violation
      return new AppError(
        AppErrorType.DATABASE_NOT_FOUND,
        `Referenced resource doesn't exist: ${error.detail}`,
        error
      );
    case "ECONNREFUSED":
    case "ENOTFOUND":
      return new AppError(AppErrorType.DATABASE_ERROR, "Database connection failed", error);
    default:
      return new AppError(AppErrorType.DATABASE_ERROR, `Database operation failed`, error);
  }
};
