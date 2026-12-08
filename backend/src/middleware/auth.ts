import type { Request, Response, NextFunction } from "express";
import { jwtVerify } from "jose";

import { env } from "../configs/env.js";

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

    res.locals.userId = Number(payload.sub);

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
}
