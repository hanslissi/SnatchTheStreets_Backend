export enum AppErrorType {
  AUTH_ERROR = "auth_error",
  DATABASE_ERROR = "db_error",
  DATABASE_DUPLICATE = "db_duplicate",
  DATABASE_NOT_FOUND = "db_not_found",
  NOT_FOUND = "not_found",
  UNKNOWN_ERROR = "unknown_error",
  INTERNAL_SERVER_ERROR = "internal_server_error",
}

export class AppError extends Error {
  constructor(
    public type: AppErrorType,
    public message: string,
    public resourceTypeAffected?: string
  ) {
    super(message);
    this.name = "AppError";
    this.resourceTypeAffected = resourceTypeAffected ?? "Resource";
    Object.setPrototypeOf(this, AppError.prototype); // ensures instanceof works
  }
}
