export enum AppErrorType {
  AUTH_ERROR = 'auth_error',
  DATABASE_ERROR = 'database_error',
  NOT_FOUND = 'not_found',
  UNKNOWN_ERROR = 'unknown_error',
  INTERNAL_SERVER_ERROR = 'internal_server_error'
}

export class AppError extends Error {
  constructor(
    public type: AppErrorType,
    public message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}