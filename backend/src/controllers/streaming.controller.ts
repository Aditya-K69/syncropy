import type { Request, Response, NextFunction } from "express";

import {
  getSongForStreaming,
  createSongReadStream,
  StreamingError,
} from "../services/streaming.service.js";

export async function streamSong(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // 1. Validate song ID.
    const songId = Number(req.params.id);

    if (!Number.isSafeInteger(songId) || songId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid song ID",
      });
      return;
    }

    // 2. Retrieve song and validate its file.
    const { filePath, fileSize } = await getSongForStreaming(songId);

    // 3. Process Range header.
    const rangeHeader = req.headers.range;

    let start = 0;
    let end = fileSize - 1;
    let statusCode = 200;

    if (rangeHeader) {
      // We support one byte range per request.
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());

      if (!match || rangeHeader.includes(",")) {
        res.status(416).set("Content-Range", `bytes */${fileSize}`).end();
        return;
      }

      const rangeStart = match[1];
      const rangeEnd = match[2];

      if (rangeStart === "" && rangeEnd === "") {
        res.status(416).set("Content-Range", `bytes */${fileSize}`).end();
        return;
      }

      if (rangeStart === "") {
        // Suffix range: bytes=-500
        const suffixLength = Number(rangeEnd);

        if (
          !Number.isSafeInteger(suffixLength) ||
          suffixLength <= 0 ||
          fileSize === 0
        ) {
          res.status(416).set("Content-Range", `bytes */${fileSize}`).end();
          return;
        }

        start = Math.max(fileSize - suffixLength, 0);
        end = fileSize - 1;
      } else {
        // Normal range: bytes=500-1000 or bytes=500-
        start = Number(rangeStart);

        if (!Number.isSafeInteger(start) || start >= fileSize) {
          res.status(416).set("Content-Range", `bytes */${fileSize}`).end();
          return;
        }

        end = rangeEnd === "" ? fileSize - 1 : Number(rangeEnd);

        if (!Number.isSafeInteger(end) || end < start) {
          res.status(416).set("Content-Range", `bytes */${fileSize}`).end();
          return;
        }

        end = Math.min(end, fileSize - 1);
      }

      statusCode = 206;
    }

    // 4. Calculate response length.
    const contentLength = end - start + 1;

    // 5. Set response headers.
    res.status(statusCode);

    res.set({
      "Content-Type": "audio/mpeg",
      "Accept-Ranges": "bytes",
      "Content-Length": String(contentLength),
      "Cache-Control": "private, no-store",
      "Content-Disposition": "inline",
    });

    if (statusCode === 206) {
      res.set("Content-Range", `bytes ${start}-${end}/${fileSize}`);
    }

    // 6. Create the filesystem stream.
    const fileStream = createSongReadStream(filePath, start, end);

    // 7. Handle file read errors.
    fileStream.on("error", (error) => {
      if (!res.headersSent) {
        next(error);
      } else {
        res.destroy(error);
      }
    });

    // 8. Stop reading when the client disconnects.
    res.on("close", () => {
      if (!res.writableEnded) {
        fileStream.destroy();
      }
    });

    // 9. Pipe audio data to the HTTP response.
    fileStream.pipe(res);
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
