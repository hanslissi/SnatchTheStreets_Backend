import "dotenv/config";
import express, { Request, Response } from "express";
import db from "./db/db";
import { exchangeToken } from "./strava-api/stravaAuth";

const app = express();

app.get("/", async (req: Request, res: Response) => {
  const result = await db.query("SELECT * FROM public.test");
  res.send(result);
});

app.get("/exchange_token", async (req: Request, res: Response) => {
  if (!!req.query.code && typeof req.query.code === "string") {
    const tokenRes = await exchangeToken(req.query.code);

    res.redirect(`http://localhost:5173?accessToken=${tokenRes.data.access_token}&refreshToken=${tokenRes.data.refresh_token}`);
  } else {
    res.send("aiaiaiii thats not a valid request");
  }
});

export default app;
