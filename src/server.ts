import express, { Request, Response } from "express";
import authRoutes from "./routes/auth";

const app = express();

app.get('/', (req: Request, res: Response) => {
  res.send('Server is running yup!');
})

app.use('/auth', authRoutes);

export default app;