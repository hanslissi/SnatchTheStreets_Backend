import { NextFunction, Request, Response } from "express";
import { AppError, AppErrorType } from "../../types/errors";
import { config } from "../../envConfig";
import { jwtPayloadSchema } from "../../types/payloadSchemas";
import { validateHeaders } from "../validateRequestSchema";
import { authFailed, redirectToLogin } from "../../helpers/responseHelpers";
import { findUserById } from "../../db/user/user.queries";
import { CheckAuthHeaders, checkAuthHeadersSchema } from "./checkAuth.schemas";
import jwt from "jsonwebtoken";

const handleErrorCookiesValidation = (res: Response) => {
  return redirectToLogin(res, { error: AppErrorType.AUTH_ERROR });
};

export const checkAuth = [
  // Validate cookie structure (basically a required middleware)
  validateHeaders(checkAuthHeadersSchema, handleErrorCookiesValidation),

  // checkAuth functionality with guaranteed cookies
  async (req: Request, res: Response, next: NextFunction) => {
    const vHeaders = req.validatedHeaders as CheckAuthHeaders;
    try {
      const token = vHeaders.authorization.split(" ")[1]; // Remove trailing "Bearer "
      const decoded = jwtPayloadSchema.parse(jwt.verify(token, config.JWT_SECRET));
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
