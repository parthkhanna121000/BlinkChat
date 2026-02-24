import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "../types/aiTypes.js";
import logger from "../utils/logger.js";

// Ensure secret exists
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET is not defined in environment");

/**
 * authenticate — validates JWT from Authorization: Bearer <token>
 * Attaches decoded payload to req.user
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized: missing or malformed token" });
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    req.user = jwt.verify(token, JWT_SECRET) as unknown as JwtPayload;
    logger.debug("JWT verified", { userId: req.user.userId });
    next();
  } catch (err) {
    logger.warn("JWT verification failed", { err });
    res.status(401).json({ error: "Unauthorized: invalid or expired token" });
  }
}

/**
 * optionalAuthenticate — attaches user if token present, but never blocks.
 * Use for endpoints that behave differently for logged-in users.
 */
export function optionalAuthenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    try {
      req.user = jwt.verify(authHeader.split(" ")[1], JWT_SECRET) as unknown as JwtPayload;
    } catch {
      // Invalid token — proceed without user context
    }
  }
  next();
}