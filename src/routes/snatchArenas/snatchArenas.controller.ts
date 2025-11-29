import { Request, Response } from "express";
import { checkAuth } from "../../middlewares/checkAuth/checkAuth";
import { validateBody, validateParams } from "../../middlewares/validateRequestSchema";
import {
  CreateArenaBody,
  createArenaBodySchema,
  GetArenaContendersParams,
  getArenaContendersParamsSchema,
  GetArenaParams,
  getArenaParamsSchema,
  GetTerritoriesParams,
  getTerritoriesParamsSchema,
  JoinArenaBody,
  joinArenaBodySchema,
  JoinArenaParams,
  joinArenaParamsSchema,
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
  createArena,
  getArena,
  getAllArenas,
  joinArena,
  getArenaContenders,
  getArenaTerritories,
} from "./snatchArenas.service";
import { randomHexColor } from "../../util/colorUtils";
import { AppError, AppErrorType, ResourceType } from "../../types/errors";

export const handleCreateArena = [
  // Only authenticated users can create arenas
  ...checkAuth,

  // Validate body structure (basically a required middleware)
  validateBody(createArenaBodySchema),

  // handleCreateArena functionality with guaranteed body and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vBody = req.validatedBody as CreateArenaBody;

    try {
      const createdArena = await createArena({
        title: vBody.title,
        startedAt: vBody.startedAt,
        createdByUserId: loggedInUser.id,
      });

      return created(res, ResourceType.ARENA, createdArena);
    } catch (error) {
      console.error("Error on snatch arena creation:", error);

      return serverError(res);
    }
  },
];

export const handleGetAllArenas = [
  // Only authenticated users can get arenas
  ...checkAuth,

  // handleGetAllArenas functionality with guaranteed body and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;

    try {
      const arenas = await getAllArenas(loggedInUser);

      return okResource(res, arenas);
    } catch (error) {
      console.error("Error on finding all snatch areas:", error);

      return serverError(res);
    }
  },
];

export const handleGetArena = [
  // Only authenticated users can get arenas
  ...checkAuth,

  // Validate params structure (basically a required middleware)
  validateParams(getArenaParamsSchema),

  // handleGetArena functionality with guaranteed params and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vParams = req.validatedParams as GetArenaParams;

    try {
      const arena = await getArena(loggedInUser, vParams.arenaCode);

      return okResource(res, arena);
    } catch (error) {
      console.error("Error on finding single arena:", error);

      if (error instanceof AppError && error.type === AppErrorType.DATABASE_NOT_FOUND) {
        return notFound(res, error.resourceTypeAffected, vParams.arenaCode);
      }

      return serverError(res);
    }
  },
];

export const handleGetArenaContenders = [
  // Only authenticated users can get contenders
  ...checkAuth,

  // Validate params structure (basically a required middleware)
  validateParams(getArenaContendersParamsSchema),

  // handleGetArenaContenders functionality with guaranteed params and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vParams = req.validatedParams as GetArenaContendersParams;

    try {
      const contenders = await getArenaContenders(loggedInUser, vParams.arenaCode);

      return okResource(res, contenders);
    } catch (error) {
      console.error("Error on finding all contenders:", error);

      if (error instanceof AppError && error.type === AppErrorType.DATABASE_NOT_FOUND) {
        return notFound(res, error.resourceTypeAffected, vParams.arenaCode);
      }

      return serverError(res);
    }
  },
];

export const handleGetTerritories = [
  // Only authenticated users can get territories
  ...checkAuth,

  // Validate params structure (basically a required middleware)
  validateParams(getTerritoriesParamsSchema),

  // handleGetTerritories functionality with guaranteed params and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vParams = req.validatedParams as GetTerritoriesParams;

    try {
      const territories = await getArenaTerritories(loggedInUser, vParams.arenaCode);

      return okResource(res, territories);
    } catch (error) {
      console.error("Error on finding all territories:", error);

      if (error instanceof AppError && error.type === AppErrorType.DATABASE_NOT_FOUND) {
        return notFound(res, error.resourceTypeAffected, vParams.arenaCode);
      }

      return serverError(res);
    }
  },
];

export const handleJoinArena = [
  // Only authenticated users can join arenas
  ...checkAuth,

  // Validate params, body structure (basically a required middleware)
  validateParams(joinArenaParamsSchema),
  validateBody(joinArenaBodySchema),

  // handleJoinArena functionality with guaranteed params, body and logged in user
  async (req: Request, res: Response) => {
    const loggedInUser = req.loggedInUser as UserRecord;
    const vParams = req.validatedParams as JoinArenaParams;
    const vBody = req.validatedBody as JoinArenaBody;

    try {
      const createdContender = await joinArena({
        userId: loggedInUser.id,
        arenaCode: vParams.arenaCode,
        color: vBody.color ?? randomHexColor(),
      });

      return created(res, ResourceType.CONTENDER, createdContender);
    } catch (error) {
      if (error instanceof AppError && error.type === AppErrorType.DATABASE_DUPLICATE) {
        // user is already a contender in this arena => idempotency
        return noContent(res);
      }

      console.error("Error on joining snatch area:", error);

      if (error instanceof AppError && error.type === AppErrorType.DATABASE_NOT_FOUND) {
        return notFound(res, ResourceType.ARENA, vParams.arenaCode);
      }

      return serverError(res);
    }
  },
];
