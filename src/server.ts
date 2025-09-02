import express, { Request, Response } from "express";
import authRoutes from "./routes/auth/auth.routes";
import snatchArenaRoutes from "./routes/snatchArenas/snatchArenas.routes";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(cookieParser());

app.get("/", (req: Request, res: Response) => {
  res.send("Server is running yup!");
});

app.use("/auth", authRoutes);

app.use("/snatchArenas", snatchArenaRoutes);

export default app;
