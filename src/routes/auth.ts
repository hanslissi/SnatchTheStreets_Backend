import { Router } from "express";
import { googleLogin, googleExchangeToken } from "../controllers/auth";
import { validateQuery } from "../middlewares/validateRequestSchema";
import { googleExchangeTokenQuerySchema } from "../schemas/auth";

const router = Router();

router.get("/google/login", googleLogin);

router.get(
  "/google/exchangeToken",
  validateQuery(googleExchangeTokenQuerySchema),
  googleExchangeToken
);

export default router;
