import { Router } from "express";
import { handleCreateSnatchPatch } from "./snatchPatches.controller";

const router = Router();

router.post("/", handleCreateSnatchPatch);

export default router;
