import { Router } from "express";
import { handleGetUser, handleGetLoggedInUser } from "./users.controller";

const router = Router();

router.get("/me", handleGetLoggedInUser);

router.get("/:userId", handleGetUser);

export default router;
