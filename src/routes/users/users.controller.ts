import { Request, Response } from "express";
import { checkAuth } from "../../middlewares/checkAuth/checkAuth";
import { validateParams } from "../../middlewares/validateRequestSchema";
import { GetSingleUserParams, getSingleUserParamsSchema } from "./users.schemas";
import { getUserById } from "./users.service";
import { notFound, okResource, serverError } from "../../helpers/responseHelpers";
import { AppError, AppErrorType } from "../../types/errors";
import { UserRecord } from "../../db/users/users.types";

export const getSingleUser = [
  // Only authenticated users can get users
  ...checkAuth,

  // Validate params structure (basically a required middleware)
  validateParams(getSingleUserParamsSchema),

  // getSingleUser functionality with guaranteed params and logged in user
  async (req: Request, res: Response) => {
    const vParams = req.validatedParams as GetSingleUserParams;

    try {
      const user = await getUserById(vParams.userId);

      return okResource(res, user);
    } catch (error) {
      console.error("Error on finding single user:", error);

      if (error instanceof AppError && error.type === AppErrorType.DATABASE_NOT_FOUND) {
        return notFound(res, error.resourceTypeAffected ?? "Resource", vParams.userId);
      }

      return serverError(res);
    }
  },
];

export const getLoggedInUser = [
  // Only authenticated users can get users
  ...checkAuth,

  // getLoggedInUser functionality with guaranteed logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;

    // query was already done in checkAuth, no need to do it again
    return okResource(res, loggedInUser);
  },
];
