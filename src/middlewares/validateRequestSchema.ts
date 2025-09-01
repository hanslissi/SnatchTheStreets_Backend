import { NextFunction, Request, Response } from "express";
import { ZodError, ZodType } from "zod";
import { badRequest, serverError } from "../helpers/responseHelpers";

export type FieldIssue = {
  field: string;
  error: string;
};

export type FieldIssues = Array<FieldIssue>;


const handleZodParseError = (res: Response, error: unknown, fieldType: 'params' | 'query' | 'body') => {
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

export const validateParams = <T extends ZodType>(schema: T) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.validatedParams = schema.parse(req.params);
      next();
    } catch (error) {
      return handleZodParseError(res, error, 'params');
    }
  };
};

export const validateQuery = <T extends ZodType>(schema: T) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.validatedQuery = schema.parse(req.query);
      next();
    } catch (error) {
      return handleZodParseError(res, error, 'query');
    }
  };
};

export const validateBody = <T extends ZodType>(schema: T) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.validatedBody = schema.parse(req.body);
      next();
    } catch (error) {
      return handleZodParseError(res, error, 'body');
    }
  };
};
