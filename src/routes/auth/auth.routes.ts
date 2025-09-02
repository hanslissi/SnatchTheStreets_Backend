import { Router } from "express";
import { googleLogin, googleExchangeToken } from "./auth.controller";

const router = Router();

router.get("/google/login", googleLogin);

router.get("/google/exchangeToken", googleExchangeToken);

export default router;
