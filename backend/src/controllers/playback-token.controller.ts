import type { Request, Response, NextFunction } from "express";

import {
  getSongForStreaming,
  StreamingError,
} from "../services/streaming.service.js";
import { createPlaybackToken } from "../services/playback-token.service.js";

export async function issuePlaybackToken(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const songId = Number(req.params.id);

    if (!Number.isSafeInteger(songId) || songId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid song ID",
      });
      return;
    }

    const userId = res.locals.userId as number | undefined;

    if (!userId || !Number.isSafeInteger(userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    // Confirm that the song exists and its file is accessible.
    await getSongForStreaming(songId);

    const token = await createPlaybackToken(userId, songId);

    res.status(200).json({
      success: true,
      message: "Playback token issued",
      data: {
        token,
        expiresIn: 120,
        streamUrl: `/streaming/songs/${songId}?token=${encodeURIComponent(token)}`,
      },
    });
  } catch (error) {
    if (error instanceof StreamingError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    next(error);
  }
}
