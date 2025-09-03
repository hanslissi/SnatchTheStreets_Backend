import { Router } from "express";
import { getSingleUser } from "./users.controller";

const router = Router();

router.get("/:userId", getSingleUser);

export default router;
