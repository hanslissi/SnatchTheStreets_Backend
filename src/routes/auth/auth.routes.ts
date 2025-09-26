import { Router } from "express";
import { handleGoogleLoginRedirect, handleGoogleExchangeToken } from "./auth.controller";

const router = Router();

router.get("/google/login", handleGoogleLoginRedirect);

router.get("/google/exchangeToken", handleGoogleExchangeToken);

export default router;
