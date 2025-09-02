import { Request, Response } from "express";
import { checkAuth } from "../../middlewares/checkAuth/checkAuth";
import { validateBody } from "../../middlewares/validateRequestSchema";
import { CreateSnatchArenaBody, createSnatchArenaBodySchema } from "./snatchArenas.schemas";
import { UserRecord } from "../../db/user/user.types";
import { created, serverError } from "../../helpers/responseHelpers";
import { createSnatchArena } from "./snatchArenas.service";

export const createNewSnatchArena = [
  // Only authenticated users can create arenas
  ...checkAuth,

  // Validate body structure (basically a required middleware)
  validateBody(createSnatchArenaBodySchema),

  // createSnatchArena functionality with guaranteed body and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vBody = req.validatedBody as CreateSnatchArenaBody;

    try {
      const createdArena = await createSnatchArena({
        title: vBody.title,
        startedAt: vBody.startedAt,
        createdByUserId: loggedInUser.id,
      });

      return created(res, "SnatchArena", createdArena);
    } catch (error) {
      console.error("Error on snatch arena creation:", error);

      return serverError(res);
    }
  },
];
