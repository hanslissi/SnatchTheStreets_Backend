import { Request } from "express";

declare global {
  namespace Express {
    interface Request {
      validatedParams?: any;
      validatedQuery?: any;
      validatedBody?: any;
    }
  }
}
