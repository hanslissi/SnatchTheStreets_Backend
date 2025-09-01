import { Request, Response } from "express";
import {
  extractGoogleUserData,
  getGoogleAuthUrl,
  oauth2Client,
  verifyIdToken,
} from "../auth/googleAuth";
import { googleExchangeTokenQuerySchema } from "../schemas/auth";
import { config } from "../envConfig";
import { appendQueryParams } from "../util/urlUtils";
import { GaxiosError } from "gaxios";
import { authFailed } from "../util/responseTemplates";
import jwt from "jsonwebtoken";
import db from "../db/db";
import z from "zod";
import { GoogleUserData } from "../types/auth";
import { DatabaseError } from "pg";
import { AuthError, AuthErrorType } from "../types/errors";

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

    const ticket = await verifyIdToken(`${tokens.id_token}`);
    const ticketPayload = ticket.getPayload();

    if (!ticketPayload) {
      throw new Error("IdToken payload could not be read");
    }

    const googleUserData = extractGoogleUserData(ticketPayload);
    const userId = await findOrCreateUser(googleUserData);

    const token = jwt.sign({ userId: userId }, config.JWT_SECRET, { expiresIn: "1h" });

    // 7. Set secure cookie
    res.cookie("auth_token", token, {
      httpOnly: true,
      secure: config.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 1000, // 1 hour
      path: "/",
    });

    return res.redirect(config.FRONTEND_BASE_URL + "/dashboard");
  } catch (err) {
    if (err instanceof AuthError) {
      return res.redirect(
        appendQueryParams(config.FRONTEND_BASE_URL, { error: err.type, message: err.message })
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

/**
 * Finds id of user of the google user data given or creates it, if it doesn't yet exist
 * @param googleUserData the google user data
 * @returns the internal user id of the google user
 * @throws {AuthError} if database operations fail
 */
const findOrCreateUser = async (googleUserData: GoogleUserData): Promise<number> => {
  const { id, email, name, picture_url } = googleUserData;

  try {
    // Try to find existing user
    const userResult = await db.query("SELECT id FROM users WHERE google_id = $1", [id]);

    if (userResult.rows.length > 0) {
      const userId = userResult.rows[0].id;

      try {
        // Update last active timestamp
        await db.query("UPDATE users SET last_active_at = current_timestamp WHERE id = $1", [
          userId,
        ]);
      } catch (updateError) {
        console.warn("Failed to update last_active_at:", updateError);
      }

      return userId;
    }

    // Otherwise reate new user
    const insertResult = await db.query(
      `INSERT INTO users (google_id, email, username, profile_picture_url, created_at, last_active_at) 
     VALUES ($1, $2, $3, $4, current_timestamp, current_timestamp) 
     RETURNING id`,
      [id, email, name, picture_url]
    );

    return insertResult.rows[0].id;
  } catch (error) {
    if (error instanceof DatabaseError) {
      // PostgreSQL unique violation
      if (error.code === "23505") {
        throw new AuthError(
          AuthErrorType.DATABASE_ERROR,
          `Duplicate user data: ${error.detail}`,
          "An account with this information already exists."
        );
      }

      if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
        throw new AuthError(
          AuthErrorType.DATABASE_ERROR,
          "Database connection failed",
          "Service temporarily unavailable."
        );
      }
    }

    throw new AuthError(
      AuthErrorType.DATABASE_ERROR,
      `Database operation failed`,
      "Unable to create your account."
    );
  }
};
