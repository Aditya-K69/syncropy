import type { Request, Response, NextFunction } from "express";
import { jwtVerify } from "jose";

import { env } from "../configs/env.js";

const JWT_SECRET = new TextEncoder().encode(env.JWT_SECRET);

export async function authenticatePlayback(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = req.query.token;

  if (typeof token !== "string" || !token) {
    res.status(401).json({
      success: false,
      message: "Playback authorization required",
    });
    return;
  }

  try {
    const { payload, protectedHeader } = await jwtVerify(token, JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "syncropy",
      audience: "syncropy-playback",
    });

    const requestedSongId = Number(req.params.id);

    if (
      protectedHeader.typ !== "JWT" ||
      payload.purpose !== "playback" ||
      !payload.sub ||
      !/^\d+$/.test(payload.sub) ||
      !Number.isSafeInteger(payload.songId) ||
      payload.songId !== requestedSongId
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid playback token",
      });
      return;
    }

    res.locals.userId = Number(payload.sub);
    res.locals.songId = payload.songId;

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired playback token",
    });
  }
}
