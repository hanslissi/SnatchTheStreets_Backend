import { Request } from "express";
import { UserRecord } from "../../src/db/user/user.types";

declare global {
  namespace Express {
    interface Request {
      validatedParams?: any;
      validatedQuery?: any;
      validatedBody?: any;
      validatedCookies?: any;
      validatedHeaders?: any;
      loggedInUser?: UserRecord;
    }
  }
}
