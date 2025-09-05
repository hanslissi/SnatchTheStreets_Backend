import { Request, Response } from "express";
import { checkAuth } from "../../middlewares/checkAuth/checkAuth";
import { validateBody, validateParams } from "../../middlewares/validateRequestSchema";
import {
  CreateNewSnatchArenaBody,
  createNewSnatchArenaBodySchema,
  GetAllSnatchArenaContendersParams,
  getAllSnatchArenaContendersParamsSchema,
  GetSingleSnatchArenaParams,
  getSingleSnatchArenaParamsSchema,
  JoinExistingSnatchArenaBody,
  joinExistingSnatchArenaBodySchema,
  JoinExistingSnatchArenaParams,
  joinExistingSnatchArenaParamsSchema,
} from "./snatchArenas.schemas";
import { UserRecord } from "../../db/users/users.types";
import {
  created,
  noContent,
  notFound,
  okResource,
  serverError,
} from "../../helpers/responseHelpers";
import {
  createSnatchArena,
  getSnatchArena,
  getSnatchArenaContenders,
  getSnatchArenas,
  joinSnatchArena,
} from "./snatchArenas.service";
import { randomHexColor } from "../../util/colorUtils";
import { AppError, AppErrorType } from "../../types/errors";

export const createNewSnatchArena = [
  // Only authenticated users can create arenas
  ...checkAuth,

  // Validate body structure (basically a required middleware)
  validateBody(createNewSnatchArenaBodySchema),

  // createNewSnatchArena functionality with guaranteed body and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vBody = req.validatedBody as CreateNewSnatchArenaBody;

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

export const getAllSnatchArenas = [
  // Only authenticated users can get arenas
  ...checkAuth,

  // getAllSnatchArenas functionality with guaranteed body and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;

    try {
      const arenas = await getSnatchArenas(loggedInUser);

      return okResource(res, arenas);
    } catch (error) {
      console.error("Error on finding all snatch areas:", error);

      return serverError(res);
    }
  },
];

export const getSingleSnatchArena = [
  // Only authenticated users can get arenas
  ...checkAuth,

  // Validate params structure (basically a required middleware)
  validateParams(getSingleSnatchArenaParamsSchema),

  // getSingleSnatchArena functionality with guaranteed params and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vParams = req.validatedParams as GetSingleSnatchArenaParams;

    try {
      const arena = await getSnatchArena(loggedInUser, vParams.arenaCode);

      return okResource(res, arena);
    } catch (error) {
      console.error("Error on finding single arena:", error);

      if (error instanceof AppError && error.type === AppErrorType.DATABASE_NOT_FOUND) {
        return notFound(res, error.resourceTypeAffected ?? "Resource", vParams.arenaCode);
      }

      return serverError(res);
    }
  },
];

export const getAllSnatchArenaContenders = [
  // Only authenticated users can get contenders
  ...checkAuth,

  // Validate params structure (basically a required middleware)
  validateParams(getAllSnatchArenaContendersParamsSchema),

  // getAllSnatchArenaContenders functionality with guaranteed params and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vParams = req.validatedParams as GetAllSnatchArenaContendersParams;

    try {
      const contenders = await getSnatchArenaContenders(loggedInUser, vParams.arenaCode);

      return okResource(res, contenders);
    } catch (error) {
      console.error("Error on finding all contenders:", error);

      if (error instanceof AppError && error.type === AppErrorType.DATABASE_NOT_FOUND) {
        return notFound(res, error.resourceTypeAffected ?? "Resource", vParams.arenaCode);
      }

      return serverError(res);
    }
  },
];

export const joinExistingSnatchArena = [
  // Only authenticated users can join arenas
  ...checkAuth,

  // Validate params, body structure (basically a required middleware)
  validateParams(joinExistingSnatchArenaParamsSchema),
  validateBody(joinExistingSnatchArenaBodySchema),

  // joinExistingSnatchArena functionality with guaranteed params, body and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vParams = req.validatedParams as JoinExistingSnatchArenaParams;
    const vBody = req.validatedBody as JoinExistingSnatchArenaBody;

    try {
      await joinSnatchArena({
        userId: loggedInUser.id,
        arenaCode: vParams.arenaCode,
        color: vBody.color ?? randomHexColor(),
      });

      return created(res, "SnatchArenaContender");
    } catch (error) {
      if (error instanceof AppError && error.type === AppErrorType.DATABASE_DUPLICATE) {
        // user is already a contender in this arena => idempotency
        return noContent(res);
      }

      console.error("Error on joining snatch area:", error);

      if (error instanceof AppError && error.type === AppErrorType.DATABASE_NOT_FOUND) {
        return notFound(res, "SnatchArena", vParams.arenaCode);
      }

      return serverError(res);
    }
  },
];
