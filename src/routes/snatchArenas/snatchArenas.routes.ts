import { Router } from "express";
import {
  getSingleSnatchArena,
  createNewSnatchArena,
  joinExistingSnatchArena,
} from "./snatchArenas.controller";

const router = Router();

router.post("/", createNewSnatchArena);

router.get("/:arenaCode", getSingleSnatchArena);

router.put("/:arenaCode/join", joinExistingSnatchArena);

export default router;
