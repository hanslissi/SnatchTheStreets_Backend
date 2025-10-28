import { Router } from "express";
import {
  handleCreateArena,
  handleGetAllArenas,
  handleGetArena,
  handleGetArenaContenders,
  handleJoinArena,
} from "./snatchArenas.controller";

const router = Router();

router.post("/", handleCreateArena);

router.get("/", handleGetAllArenas);

router.get("/:arenaCode", handleGetArena);

router.get("/:arenaCode/contenders", handleGetArenaContenders);

router.put("/:arenaCode/join", handleJoinArena);

export default router;
