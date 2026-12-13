"use client";

import { usePlayer } from "@/context/PlayerContext";

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export default function MusicPlayer() {
  const {
    currentSong,
    isPlaying,
    isLoading,
    currentTime,
    duration,
    volume,
    error,
    togglePlay,
    seek,
    setVolume,
    stop,
  } = usePlayer();

  if (!currentSong) return null;

  return (
    <aside className="fixed inset-x-0 bottom-0 z-50 border-t border-text/10 bg-background/95 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-3 md:grid-cols-[1fr_minmax(260px,1.4fr)_1fr]">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-xl text-secondary">
            ♪
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{currentSong.title}</p>
            <p className="truncate text-xs text-text/50">
              {currentSong.performer || "Unknown performer"}
            </p>
            {error && <p className="truncate text-xs text-primary">{error}</p>}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={() => void togglePlay()}
            disabled={isLoading}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-text text-background transition hover:opacity-80 disabled:opacity-50"
          >
            {isLoading ? "…" : isPlaying ? "Ⅱ" : "▶"}
          </button>

          <div className="flex w-full items-center gap-2">
            <span className="w-10 text-right text-[10px] tabular-nums text-text/50">
              {formatTime(currentTime)}
            </span>
            <input
              aria-label="Seek"
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(currentTime, duration || 0)}
              onChange={(event) => void seek(Number(event.target.value))}
              disabled={!duration}
              className="w-full accent-primary"
            />
            <span className="w-10 text-[10px] tabular-nums text-text/50">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <span className="text-xs text-text/50">Volume</span>
          <input
            aria-label="Volume"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            className="w-24 accent-primary"
          />
          <button
            type="button"
            onClick={stop}
            aria-label="Close player"
            className="rounded-md px-2 py-1 text-sm text-text/50 hover:bg-text/5 hover:text-text"
          >
            ×
          </button>
        </div>
      </div>
    </aside>
  );
}
