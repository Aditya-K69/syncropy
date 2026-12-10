import type { Request, Response, NextFunction } from "express";
import { jwtVerify } from "jose";

import { env } from "../configs/env.js";
import type { UserRole } from "../db/schema.js";

const JWT_SECRET = new TextEncoder().encode(env.JWT_SECRET);

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "syncropy",
      audience: "syncropy",
    });

    if (!payload.sub || !/^\d+$/.test(payload.sub)) {
      res.status(401).json({
        success: false,
        message: "Invalid access token",
      });
      return;
    }

    if (payload.role !== "admin" && payload.role !== "user") {
      res.status(401).json({
        success: false,
        message: "Invalid access token",
      });
      return;
    }

    res.locals.userId = Number(payload.sub);
    res.locals.userRole = payload.role as UserRole;

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
}

export function authorizeRole(...allowedRoles: UserRole[]) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    const userRole = res.locals.userRole as UserRole | undefined;

    if (!userRole || !allowedRoles.includes(userRole)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
      return;
    }

    next();
  };
}
