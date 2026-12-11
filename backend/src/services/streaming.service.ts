import { resolve, relative, isAbsolute, sep } from "node:path";
import { realpath, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";

import { eq } from "drizzle-orm";

import { db } from "../configs/database.js";
import { env } from "../configs/env.js";
import { songs } from "../db/schema.js";

export class StreamingError extends Error {
  constructor(
    message: string,
    public statusCode: number,
  ) {
    super(message);
    this.name = "StreamingError";
  }
}

function isOutsideRoot(root: string, target: string): boolean {
  const rel = relative(root, target);

  return rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel);
}

async function resolveSongFile(
  songRelativePath: string,
): Promise<{ filePath: string; fileSize: number }> {
  if (!songRelativePath || isAbsolute(songRelativePath)) {
    throw new StreamingError("Invalid song path", 400);
  }

  const libraryRoot = await realpath(env.MUSIC_LIBRARY_PATH);

  const candidatePath = resolve(env.MUSIC_LIBRARY_PATH, songRelativePath);

  // First check: lexical path containment.
  if (isOutsideRoot(env.MUSIC_LIBRARY_PATH, candidatePath)) {
    throw new StreamingError("Invalid song path", 400);
  }

  let actualPath: string;

  try {
    actualPath = await realpath(candidatePath);
  } catch (error: any) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") {
      throw new StreamingError("Audio file not found", 404);
    }

    throw error;
  }

  // Second check: actual filesystem containment.
  if (isOutsideRoot(libraryRoot, actualPath)) {
    throw new StreamingError("Invalid song path", 400);
  }

  const fileInfo = await stat(actualPath);

  if (!fileInfo.isFile()) {
    throw new StreamingError("Invalid audio file", 400);
  }

  return {
    filePath: actualPath,
    fileSize: fileInfo.size,
  };
}

export async function getSongForStreaming(songId: number) {
  const [song] = await db
    .select()
    .from(songs)
    .where(eq(songs.id, songId))
    .limit(1);

  if (!song) {
    throw new StreamingError("Song not found", 404);
  }

  const file = await resolveSongFile(song.relativePath);

  return {
    song,
    ...file,
  };
}

export function createSongReadStream(
  filePath: string,
  start?: number,
  end?: number,
) {
  return createReadStream(filePath, {
    ...(start !== undefined && { start }),
    ...(end !== undefined && { end }),
  });
}
