import type { Request, Response, NextFunction } from "express";
import { readdir, stat } from "node:fs/promises";
import { relative, join, extname, basename, sep } from "node:path";
import { parseFile } from "music-metadata";
import { eq } from "drizzle-orm";

import { db } from "../configs/database.js";
import { env } from "../configs/env.js";
import logger from "../configs/logger.js";
import { songs } from "../db/schema.js";
import { scanLibrarySchema } from "../zod-validations/library.schema.js";

type ScanSummary = {
  filesDiscovered: number;
  songsAdded: number;
  songsUpdated: number;
  filesSkipped: number;
  errors: number;
};

async function getMp3Files(directory: string): Promise<string[]> {
  const files: string[] = [];
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await getMp3Files(fullPath)));
      continue;
    }

    if (entry.isFile() && extname(entry.name).toLowerCase() === ".mp3") {
      files.push(fullPath);
    }
  }

  return files;
}

export const scanLibraryController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { force } = scanLibrarySchema.parse(req.body ?? {});

    const libraryPath = env.MUSIC_LIBRARY_PATH;
    const directoryStats = await stat(libraryPath);

    if (!directoryStats.isDirectory()) {
      throw new Error("MUSIC_LIBRARY_PATH is not a directory");
    }

    const files = await getMp3Files(libraryPath);

    const summary: ScanSummary = {
      filesDiscovered: files.length,
      songsAdded: 0,
      songsUpdated: 0,
      filesSkipped: 0,
      errors: 0,
    };

    for (const filePath of files) {
      try {
        const relativePath = relative(libraryPath, filePath)
          .split(sep)
          .join("/");

        const [existingSong] = await db
          .select({ id: songs.id })
          .from(songs)
          .where(eq(songs.relativePath, relativePath))
          .limit(1);

        if (existingSong && !force) {
          summary.filesSkipped++;
          continue;
        }

        const [fileStats, metadata] = await Promise.all([
          stat(filePath),
          parseFile(filePath),
        ]);

        const duration = metadata.format.duration;

        if (duration === undefined || !Number.isFinite(duration)) {
          throw new Error("Unable to extract audio duration");
        }

        const songData = {
          title:
            metadata.common.title?.trim() ||
            basename(filePath, extname(filePath)),

          performer: metadata.common.artist ?? null,
          relativePath,
          durationMs: Math.round(duration * 1000),
          fileSizeBytes: fileStats.size,

          codec: metadata.format.codec ?? null,
          bitrateMode: null,
          bitrate: metadata.format.bitrate
            ? Math.round(metadata.format.bitrate)
            : null,
          sampleRate: metadata.format.sampleRate ?? null,
          channels: metadata.format.numberOfChannels ?? null,

          updatedAt: new Date(),
        };

        if (existingSong) {
          await db
            .update(songs)
            .set(songData)
            .where(eq(songs.relativePath, relativePath));

          summary.songsUpdated++;
        } else {
          await db.insert(songs).values(songData);

          summary.songsAdded++;
        }
      } catch (error) {
        summary.errors++;

        logger.error({ err: error, filePath }, "Failed to process music file");
      }
    }

    logger.info({ summary }, "Music library scan completed");

    res.status(200).json({
      success: true,
      message: "Library scan completed",
      summary,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllSongsController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const allSongs = await db.select().from(songs);

    res.status(200).json({
      success: true,
      count: allSongs.length,
      data: allSongs,
    });
  } catch (error) {
    logger.error({ err: error }, "Failed to fetch songs");
    next(error);
  }
};

// GET /api/library/songs/:id
export const getSongByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const songId = Number(req.params.id);

    if (!Number.isSafeInteger(songId) || songId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid song ID",
      });
      return;
    }

    const [song] = await db
      .select()
      .from(songs)
      .where(eq(songs.id, songId))
      .limit(1);

    if (!song) {
      res.status(404).json({
        success: false,
        message: "Song not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: song,
    });
  } catch (error) {
    logger.error({ err: error, songId: req.params.id }, "Failed to fetch song");

    next(error);
  }
};
