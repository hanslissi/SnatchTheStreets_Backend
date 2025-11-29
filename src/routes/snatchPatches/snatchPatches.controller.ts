import { Request, Response } from "express";
import { checkAuth } from "../../middlewares/checkAuth/checkAuth";
import { UserRecord } from "../../db/users/users.types";
import { validateBody } from "../../middlewares/validateRequestSchema";
import { CreateNewPatchBody, handleCreatePatchBodySchema } from "./snatchPatches.schemas";
import { createPatch } from "./snatchPatches.service";
import { created, notFound, serverError } from "../../helpers/responseHelpers";
import { AppError, AppErrorType, ResourceType } from "../../types/errors";

export const handleCreatePatch = [
  // Only authenticated users can create patches
  ...checkAuth,

  // Validate body structure (basically a required middleware)
  validateBody(handleCreatePatchBodySchema),

  // handleCreatePatch functionality with guaranteed body and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vBody = req.validatedBody as CreateNewPatchBody;

    try {
      const createdPatch = await createPatch(
        loggedInUser.id,
        vBody.arenaCode,
        vBody.patchGeometry,
        vBody.contenderCoOwnerIds
      );

      return created(res, ResourceType.PATCH, createdPatch);
    } catch (error) {
      console.error("Error on snatch patch creation:", error);

      if (error instanceof AppError) {
        if (error.type === AppErrorType.DATABASE_NOT_FOUND) {
          return notFound(res, error.resourceTypeAffected);
        }
      }

      return serverError(res);
    }
  },
];
