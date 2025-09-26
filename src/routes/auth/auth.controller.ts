import { Request, Response } from "express";
import {
  extractUserFromTokens,
  getGoogleAuthUrl,
  oauth2Client,
} from "../../integrations/google/googleAuth";
import { GoogleExchangeTokenQuery, googleExchangeTokenQuerySchema } from "./auth.schemas";
import { config } from "../../envConfig";
import { GaxiosError } from "gaxios";
import { getOrCreateUser } from "./auth.service";
import { AppError, AppErrorType } from "../../types/errors";
import { redirectToLogin } from "../../helpers/responseHelpers";
import { JWTPayloadInput } from "../../types/payloadSchemas";
import { validateQuery } from "../../middlewares/validateRequestSchema";
import jwt from "jsonwebtoken";

export const handleGoogleLoginRedirect = (_: Request, res: Response) => {
  const googleAuthUrl = getGoogleAuthUrl();
  return res.redirect(googleAuthUrl);
};

/**
 * Here redirecting to frontend is ok, because this will never be a fetch from the frontend
 */
export const handleGoogleExchangeToken = [
  // Validate query structure (basically a required middleware)
  validateQuery(googleExchangeTokenQuerySchema),

  // handleGoogleExchangeToken functionality with guaranteed query
  async (req: Request, res: Response) => {
    const vQuery = req.validatedQuery as GoogleExchangeTokenQuery;

    try {
      if (vQuery.error) {
        throw new AppError(AppErrorType.AUTH_ERROR, `Google sent back an error: ${vQuery.error}`);
      }

      if (!vQuery.code) {
        throw new AppError(AppErrorType.AUTH_ERROR, `Google auth code not provided`);
      }

      const { tokens } = await oauth2Client.getToken(vQuery.code);
      const userData = await extractUserFromTokens(tokens);
      const userId = await getOrCreateUser(userData);

      const jwtPayload: JWTPayloadInput = {
        userId: userId,
      };

      const token = jwt.sign(jwtPayload, config.JWT_SECRET, { expiresIn: "1h" });

      res.cookie("auth_token", token, {
        httpOnly: true,
        secure: config.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 60 * 60 * 1000, // 1 hour
        path: "/",
      });

      return redirectToLogin(res, { success: true });
    } catch (err) {
      console.error("Error on google auth token exchange/user login and creation:", err);

      if (err instanceof AppError) {
        return redirectToLogin(res, { error: err.type });
      }

      if (err instanceof GaxiosError && err.response?.data) {
        const { error } = err.response.data;

        if (error === "invalid_grant") {
          // code was invalid, restart oauth process
          return handleGoogleLoginRedirect(req, res);
        }
      }

      return redirectToLogin(res, { error: AppErrorType.AUTH_ERROR });
    }
  },
];
