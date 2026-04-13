import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "./errors";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ code: err.code, message: err.message });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({
      code: "VALIDATION_ERROR",
      message: "Validation failed",
      errors: err.issues,
    });
    return;
  }
  res
    .status(500)
    .json({ code: "INTERNAL_ERROR", message: "Something went wrong" });
}
