import { Request, Response } from "express";
import {
  extractUserFromTokens,
  getGoogleAuthUrl,
  oauth2Client,
} from "../../integrations/google/googleAuth";
import { googleExchangeTokenQuerySchema } from "./auth.schemas";
import { config } from "../../envConfig";
import { appendQueryParams } from "../../util/urlUtils";
import { GaxiosError } from "gaxios";
import jwt from "jsonwebtoken";
import { findOrCreateUser } from "./auth.service";
import z from "zod";
import { AppError } from "../../types/errors";
import { authFailed } from "../../helpers/responseHelpers";

export const googleLogin = (_: Request, res: Response) => {
  const googleAuthUrl = getGoogleAuthUrl();
  return res.redirect(googleAuthUrl);
};

export const googleExchangeToken = async (req: Request, res: Response) => {
  const vQuery = req.validatedQuery as z.infer<typeof googleExchangeTokenQuerySchema>;

  if (vQuery.error) {
    return res.redirect(appendQueryParams(config.FRONTEND_BASE_URL, { error: vQuery.error }));
  }

  if (!vQuery.code) {
    return authFailed(res);
  }

  try {
    const { tokens } = await oauth2Client.getToken(vQuery.code);
    const userData = await extractUserFromTokens(tokens);
    const userId = await findOrCreateUser(userData);

    const token = jwt.sign({ userId: userId }, config.JWT_SECRET, { expiresIn: "1h" });

    res.cookie("auth_token", token, {
      httpOnly: true,
      secure: config.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 1000, // 1 hour
      path: "/",
    });

    return res.redirect(config.FRONTEND_BASE_URL + "/dashboard");
  } catch (err) {
    console.error("Error on google auth token exchange/user login and creation:", err);

    if (err instanceof AppError) {
      return res.redirect(
        appendQueryParams(config.FRONTEND_BASE_URL, { error: err.type })
      );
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
};
