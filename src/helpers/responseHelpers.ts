import { Response } from "express";
import httpStatus from "../constants/httpStatus";
import { config } from "../envConfig";
import { FieldIssues } from "../middlewares/validateRequestSchema";
import { appendQueryParams } from "../util/urlUtils";
import { AppErrorType } from "../types/errors";
import { FRONTEND_LOGIN_PATH } from "../constants/frontendPaths";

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

export const authFailed = (res: Response) => {
  return redirectToLogin(res, {
    error: AppErrorType.AUTH_ERROR,
  });
};

export const redirectToLogin = (
  res: Response,
  params: Record<string, string | number | boolean>
) => {
  return res.redirect(
    appendQueryParams(`${config.FRONTEND_BASE_URL}${FRONTEND_LOGIN_PATH}`, params)
  );
};
