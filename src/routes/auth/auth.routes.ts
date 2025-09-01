import { Router } from "express";
import { googleLogin, googleExchangeToken } from "./auth.controller";
import { validateQuery } from "../../middlewares/validateRequestSchema";
import { googleExchangeTokenQuerySchema } from "./auth.schemas";

const router = Router();

router.get("/google/login", googleLogin);

router.get(
  "/google/exchangeToken",
  validateQuery(googleExchangeTokenQuerySchema),
  googleExchangeToken
);

export default router;
