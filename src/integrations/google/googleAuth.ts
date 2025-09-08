import { google } from "googleapis";
import { config } from "../../envConfig";
import { Credentials } from "google-auth-library";
import { getRobohashPictureUrl } from "../../util/urlUtils";
import { CreateUserInput } from "../../db/users/users.types";
import { AppError, AppErrorType } from "../../types/errors";

const DEFAULT_SCOPES = ["openid", "email", "profile"];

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

export const extractUserFromTokens = async (tokens: Credentials) => {
  const ticket = await verifyIdToken(`${tokens.id_token}`);
  const payload = ticket.getPayload();

  if (!payload) throw new AppError(AppErrorType.AUTH_ERROR, "IdToken payload could not be read");

  const { sub: id, email, name } = payload;

  if (!email) throw new AppError(AppErrorType.AUTH_ERROR, "Google user email not found");
  if (!name) throw new AppError(AppErrorType.AUTH_ERROR, "Google user name not found");

  const user: CreateUserInput = {
    googleId: id,
    email,
    name,
    pictureUrl: getRobohashPictureUrl(id),
  };

  return user;
};
