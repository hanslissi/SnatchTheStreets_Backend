import { Router } from "express";
import { createNewSnatchPatch } from "./snatchPatches.controller";

const router = Router();

router.post("/", createNewSnatchPatch);

export default router;
