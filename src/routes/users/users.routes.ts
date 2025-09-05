import { Router } from "express";
import { getSingleUser, getLoggedInUser } from "./users.controller";

const router = Router();

router.get("/me", getLoggedInUser);

router.get("/:userId", getSingleUser);

export default router;
