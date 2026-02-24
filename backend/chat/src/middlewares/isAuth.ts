import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

interface IUser {
  _id: string;
  name: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}

export const isAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    // 1. Strict check for the header
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ message: "Please Login - No Auth header" });
      return;
    }

    // 2. Extract token and ensure it's not undefined/empty
    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).json({ message: "Token missing from Bearer header" });
      return;
    }

    // 3. Ensure the Secret exists (Fixes the other TS2769 error)
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error("JWT_SECRET is missing in .env");
      res.status(500).json({ message: "Internal Server Error" });
      return;
    }

    // 4. Verify (Now both 'token' and 'secret' are guaranteed strings)
    const decodedValue = jwt.verify(token, secret) as JwtPayload;

    if (!decodedValue || typeof decodedValue === "string" || !decodedValue.user) {
      res.status(401).json({ message: "Invalid token payload" });
      return;
    }

    req.user = decodedValue.user as IUser;
    next();

  } catch (error) {
    res.status(401).json({
      message: "Authentication failed",
      error: error instanceof Error ? error.message : "JWT error",
    });
  }
};

export default isAuth;