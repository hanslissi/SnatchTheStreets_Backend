import { NextFunction, Request, Response } from "express";
import { ZodError, ZodType } from "zod";
import { badRequest, serverError } from "../helpers/responseHelpers";

export type FieldIssue = {
  field: string;
  error: string;
};

export type FieldIssues = Array<FieldIssue>;

const defaultHandleZodParseError = (
  res: Response,
  error: unknown,
  fieldType: "params" | "query" | "body" | "cookies" | "headers"
) => {
  if (error instanceof ZodError) {
    const fieldIssues: FieldIssues = error.issues.map((issue) => ({
      field: `${fieldType}.${issue.path.join(".")}`,
      error: issue.message,
    }));

    return badRequest(res, fieldIssues);
  } else {
    return serverError(res);
  }
};

export const validateParams = <T extends ZodType>(
  schema: T,
  onError: (
    res: Response,
    error: unknown,
    fieldType: "params"
  ) => Response | void = defaultHandleZodParseError
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.validatedParams = schema.parse(req.params);
      next();
    } catch (error) {
      return onError(res, error, "params");
    }
  };
};

export const validateQuery = <T extends ZodType>(
  schema: T,
  onError: (
    res: Response,
    error: unknown,
    fieldType: "query"
  ) => Response | void = defaultHandleZodParseError
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.validatedQuery = schema.parse(req.query);
      next();
    } catch (error) {
      return onError(res, error, "query");
    }
  };
};

export const validateBody = <T extends ZodType>(
  schema: T,
  onError: (
    res: Response,
    error: unknown,
    fieldType: "body"
  ) => Response | void = defaultHandleZodParseError
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.validatedBody = schema.parse(req.body);
      next();
    } catch (error) {
      return onError(res, error, "body");
    }
  };
};

export const validateCookies = <T extends ZodType>(
  schema: T,
  onError: (
    res: Response,
    error: unknown,
    fieldType: "cookies"
  ) => Response | void = defaultHandleZodParseError
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.validatedCookies = schema.parse(req.cookies);
      next();
    } catch (error) {
      return onError(res, error, "cookies");
    }
  };
};

export const validateHeaders = <T extends ZodType>(
  schema: T,
  onError: (
    res: Response,
    error: unknown,
    fieldType: "headers"
  ) => Response | void = defaultHandleZodParseError
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.validatedHeaders = schema.parse(req.headers);
      next();
    } catch (error) {
      return onError(res, error, "headers");
    }
  };
};
