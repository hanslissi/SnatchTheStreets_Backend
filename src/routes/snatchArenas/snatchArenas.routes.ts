import { Router } from "express";
import {
  handleCreateSnatchArena,
  handleGetAllSnatchArenas,
  handleGetSnatchArena,
  handleGetSnatchArenaContenders,
  handleJoinSnatchArena,
} from "./snatchArenas.controller";

const router = Router();

router.post("/", handleCreateSnatchArena);

router.get("/", handleGetAllSnatchArenas);

router.get("/:arenaCode", handleGetSnatchArena);

router.get("/:arenaCode/contenders", handleGetSnatchArenaContenders);

router.put("/:arenaCode/join", handleJoinSnatchArena);

export default router;
