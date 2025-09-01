export enum ErrorType {
  UNKNOWN_ERROR = 'unknown_error'
}

export enum AuthErrorType {
  OAUTH_ERROR = 'oauth_error',
  DATABASE_ERROR = 'database_error', 
  VALIDATION_ERROR = 'validation_error',
  TOKEN_ERROR = 'token_error',
  UNKNOWN_ERROR = 'unknown_error'
}

export class AuthError extends Error {
  constructor(
    public type: AuthErrorType,
    public message: string,
    public userMessage: string,
  ) {
    super(message);
    this.name = 'AuthError';
  }
}