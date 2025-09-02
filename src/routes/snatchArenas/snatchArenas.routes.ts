import { Router } from "express";
import { createNewSnatchArena } from "./snatchArenas.controller";

const router = Router();

router.post("/", createNewSnatchArena)

export default router;