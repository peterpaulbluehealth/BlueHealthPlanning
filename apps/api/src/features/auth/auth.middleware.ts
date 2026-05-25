import { type RequestHandler } from "express";
import { verifyToken } from "../../lib/auth";
import { AppError } from "../../lib/errors";

// Extend Express.User so passport + our JWT payload share one compatible type
declare global {
  namespace Express {
    interface User {
      id: string;
      role: string;
    }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError(401, "UNAUTHORIZED", "Missing or invalid authorization header"));
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload) {
    return next(new AppError(401, "UNAUTHORIZED", "Invalid or expired token"));
  }
  // req.user is typed as Express.User | undefined by @types/passport
  req.user = { id: payload.userId, role: payload.role };
  next();
};

export const requireAdmin: RequestHandler = (req, res, next) => {
  requireAuth(req, res, (err) => {
    if (err) return next(err);
    if (req.user?.role !== "ADMIN") {
      return next(new AppError(403, "FORBIDDEN", "Admin access required"));
    }
    next();
  });
};
