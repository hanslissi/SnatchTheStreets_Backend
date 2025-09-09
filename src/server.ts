import express, { Request, Response } from "express";
import authRoutes from "./routes/auth/auth.routes";
import snatchArenasRoutes from "./routes/snatchArenas/snatchArenas.routes";
import snatchPatchesRoutes from "./routes/snatchPatches/snatchPatches.routes";
import usersRoutes from "./routes/users/users.routes";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./envConfig";

const app = express();

app.set("trust proxy", 1);

app.use(bodyParser.urlencoded({ extended: true }));
app.use(
  bodyParser.json({
    limit: "10mb",
  })
);

app.use(cookieParser());

app.use(
  cors({
    origin: config.FRONTEND_BASE_URL,
    credentials: true,
  })
);

app.get("/", (req: Request, res: Response) => {
  res.send("Server is running yup!");
});

app.use("/auth", authRoutes);

app.use("/users", usersRoutes);

app.use("/snatchArenas", snatchArenasRoutes);

app.use("/snatchPatches", snatchPatchesRoutes);

export default app;
