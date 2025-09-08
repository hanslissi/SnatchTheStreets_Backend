import { Router } from "express";
import {
  createNewSnatchArena,
  getAllSnatchArenas,
  getSingleSnatchArena,
  getAllSnatchArenaContenders,
  joinExistingSnatchArena,
} from "./snatchArenas.controller";

const router = Router();

router.post("/", createNewSnatchArena);

router.get("/", getAllSnatchArenas);

router.get("/:arenaCode", getSingleSnatchArena);

router.get("/:arenaCode/contenders", getAllSnatchArenaContenders);

router.put("/:arenaCode/join", joinExistingSnatchArena);

export default router;
