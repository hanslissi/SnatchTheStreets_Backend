import { google } from "googleapis";
import { config } from "../envConfig";
import crypto from "crypto";
import { GoogleUserData } from "../types/auth";
import { TokenPayload } from "google-auth-library";
import { getRobohashPictureUrl } from "../util/urlUtils";

const DEFAULT_SCOPES = ["openid", "email", "profile"];

export const generateStateValue = () => crypto.randomBytes(32).toString("hex");

export const oauth2Client = new google.auth.OAuth2(
  config.GOOGLE_CLIENT_ID,
  config.GOOGLE_CLIENT_SECRET,
  `${config.BACKEND_BASE_URL}:${config.APP_PORT}/auth/google/exchangeToken`
);

const googleOauth2 = google.oauth2({
  auth: oauth2Client,
  version: "v2",
});

export const getGoogleAuthUrl = () => {
  return oauth2Client.generateAuthUrl({
    scope: DEFAULT_SCOPES,
  });
};

export const getGoogleUserInfo = () => {
  return googleOauth2.userinfo.get();
};

export const verifyIdToken = (idToken: string) => {
  return oauth2Client.verifyIdToken({
    idToken,
    audience: config.GOOGLE_CLIENT_ID,
  });
};

export const extractGoogleUserData = (payload: TokenPayload): GoogleUserData => {
  const { sub: id, email, name } = payload;

  if (!email) throw new Error("Google user email not found");
  if (!name) throw new Error("Google user name not found");

  return { id, email, name, picture_url: getRobohashPictureUrl(id) };
};
