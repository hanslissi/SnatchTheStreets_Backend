import { Request, Response } from "express";
import {
  extractUserFromTokens,
  getGoogleAuthUrl,
  oauth2Client,
} from "../../integrations/google/googleAuth";
import { GoogleExchangeTokenQuery, googleExchangeTokenQuerySchema } from "./auth.schemas";
import { config } from "../../envConfig";
import { GaxiosError } from "gaxios";
import { findOrCreateUser } from "./auth.service";
import { AppError } from "../../types/errors";
import { authFailed, redirectToLogin } from "../../helpers/responseHelpers";
import { JWTPayloadInput } from "../../types/payloadSchemas";
import { validateQuery } from "../../middlewares/validateRequestSchema";
import jwt from "jsonwebtoken";

export const googleLogin = (_: Request, res: Response) => {
  const googleAuthUrl = getGoogleAuthUrl();
  return res.redirect(googleAuthUrl);
};

export const googleExchangeToken = [
  // Validate query structure (basically a required middleware)
  validateQuery(googleExchangeTokenQuerySchema),

  // googleExchangeToken functionality with guaranteed query
  async (req: Request, res: Response) => {
    const vQuery = req.validatedQuery as GoogleExchangeTokenQuery;

    if (vQuery.error) {
      return redirectToLogin(res, { error: vQuery.error });
    }

    if (!vQuery.code) {
      return authFailed(res);
    }

    try {
      const { tokens } = await oauth2Client.getToken(vQuery.code);
      const userData = await extractUserFromTokens(tokens);
      const userId = await findOrCreateUser(userData);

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
          return googleLogin(req, res);
        }
      }

      return authFailed(res);
    }
  },
];
