import { Request, Response } from "express";
import { checkAuth } from "../../middlewares/checkAuth/checkAuth";
import { UserRecord } from "../../db/users/users.types";
import { validateBody } from "../../middlewares/validateRequestSchema";
import { CreateNewSnatchPatchBody, createNewSnatchPatchBodySchema } from "./snatchPatches.schemas";
import { makeLineString } from "../../util/latlongUtils";
import { createSnatchPatch } from "./snatchPatches.service";
import { created, notFound, serverError } from "../../helpers/responseHelpers";
import { AppError, AppErrorType } from "../../types/errors";

export const createNewSnatchPatch = [
  // Only authenticated users can create patches
  ...checkAuth,

  // Validate body structure (basically a required middleware)
  validateBody(createNewSnatchPatchBodySchema),

  // createNewSnatchPatch functionality with guaranteed body and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vBody = req.validatedBody as CreateNewSnatchPatchBody;

    const lineString = makeLineString(vBody.points);

    try {
      await createSnatchPatch(loggedInUser.id, vBody.arenaCode, lineString);

      return created(res, "SnatchPatch");
    } catch (error) {
      console.error("Error on snatch patch creation:", error);

      if (error instanceof AppError) {
        if (error.type === AppErrorType.DATABASE_NOT_FOUND) {
          return notFound(res, error.resourceTypeAffected ?? "Resource");
        }
      }

      return serverError(res);
    }
  },
];
