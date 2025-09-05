import { NextFunction, Request, Response } from "express";
import { AppError, AppErrorType } from "../../types/errors";
import { config } from "../../envConfig";
import { jwtPayloadSchema } from "../../types/payloadSchemas";
import { validateCookies } from "../validateRequestSchema";
import { authFailed, redirectToLogin } from "../../helpers/responseHelpers";
import { findUserById } from "../../db/users/users.queries";
import { CheckAuthCookies, checkAuthCookiesSchema } from "./checkAuth.schemas";
import jwt from "jsonwebtoken";

const handleErrorCookiesValidation = (res: Response) => {
  console.log("Yeah cookies not found...");
  return redirectToLogin(res, { error: AppErrorType.AUTH_ERROR });
};

export const checkAuth = [
  // Validate cookie structure (basically a required middleware)
  validateCookies(checkAuthCookiesSchema, handleErrorCookiesValidation),

  // checkAuth functionality with guaranteed cookies
  async (req: Request, res: Response, next: NextFunction) => {
    const vCookies = req.validatedCookies as CheckAuthCookies;
    try {
      const decoded = jwtPayloadSchema.parse(jwt.verify(vCookies.auth_token, config.JWT_SECRET));
      const userData = await findUserById(decoded.userId);

      if (!userData) {
        throw new AppError(AppErrorType.NOT_FOUND, `couldn't find user with id: ${decoded.userId}`);
      }

      req.loggedInUser = userData;
      next();
    } catch (error) {
      console.error("Error in checkAuth:", error);
      return authFailed(res);
    }
  },
];
