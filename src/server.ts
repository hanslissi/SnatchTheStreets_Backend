import express, { Request, Response } from "express";
import authRoutes from "./routes/auth/auth.routes";
import snatchArenasRoutes from "./routes/snatchArenas/snatchArenas.routes";
import snatchPatchesRoutes from "./routes/snatchPatches/snatchPatches.routes";
import usersRoutes from "./routes/users/users.routes";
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

app.use("/users", usersRoutes);

app.use("/snatchArenas", snatchArenasRoutes);

app.use("/snatchPatches", snatchPatchesRoutes);

export default app;
