import { Router } from "express";
import {
  handleCreateArena,
  handleGetAllArenas,
  handleGetArena,
  handleGetArenaContenders,
  handleGetTerritories,
  handleJoinArena,
} from "./snatchArenas.controller";

const router = Router();

router.post("/", handleCreateArena);

router.get("/", handleGetAllArenas);

router.get("/:arenaCode", handleGetArena);

router.get("/:arenaCode/contenders", handleGetArenaContenders);

router.get("/:arenaCode/territories", handleGetTerritories);

router.put("/:arenaCode/join", handleJoinArena);

export default router;
