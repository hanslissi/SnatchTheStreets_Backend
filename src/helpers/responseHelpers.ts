import { Response } from "express";
import httpStatus from "../constants/httpStatus";
import { config } from "../envConfig";
import { FieldIssues } from "../middlewares/validateRequestSchema";
import { appendQueryParams } from "../util/urlUtils";
import { AppErrorType } from "../types/errors";

export const serverError = (res: Response) => {
  return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
    error: AppErrorType.INTERNAL_SERVER_ERROR,
    message: "Well, something failed...",
  });
};

export const badRequest = (res: Response, issues: FieldIssues = []) => {
  return res.status(httpStatus.BAD_REQUEST).json({
    error: "BAD_REQUEST",
    message: "The request could not be understood or was missing required parameters",
    issues,
  });
};

export const authFailed = (res: Response, redirectUrl?: string) => {
  return res.redirect(
    appendQueryParams(redirectUrl ?? config.FRONTEND_BASE_URL, {
      error: AppErrorType.AUTH_ERROR,
    })
  );
};
