import { Router } from "express";
import { createNewSnatchArena, joinExistingSnatchArena } from "./snatchArenas.controller";

const router = Router();

router.post("/", createNewSnatchArena);

router.put("/:arenaCode/join", joinExistingSnatchArena);

export default router;
