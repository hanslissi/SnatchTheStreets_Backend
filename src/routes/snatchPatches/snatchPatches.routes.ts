import { Router } from "express";
import { handleCreatePatch } from "./snatchPatches.controller";

const router = Router();

router.post("/", handleCreatePatch);

export default router;
