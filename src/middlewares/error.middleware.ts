import { Request, Response, NextFunction } from "express";

export interface AppError {
  status?: number;
  message?: string;
}

export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const status = err.status || 500;
  const message = err.message || "internal server error";
  res.status(status).json({ message });
};
