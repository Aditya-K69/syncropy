"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "@/context/AuthContext";
import { usePlayer } from "@/context/PlayerContext";
import { getAllSongs, scanLibrary } from "@/lib/library";
import type { Song, ScanSummary } from "@/types/library";

function formatDuration(durationMs: number): string {
  const totalSeconds = Math.floor(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;

  const units = ["KB", "MB", "GB", "TB"];
  let size = bytes / 1024;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

function formatBitrate(bitrate: number | null): string {
  if (!bitrate) return "Unknown";
  return `${Math.round(bitrate / 1000)} kbps`;
}

function formatSampleRate(sampleRate: number | null): string {
  if (!sampleRate) return "Unknown";
  return `${(sampleRate / 1000).toFixed(1)} kHz`;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function LibraryPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { playSong, togglePlay, currentSong, isPlaying } = usePlayer();

  const [songs, setSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [search, setSearch] = useState("");
  const [isFetching, setIsFetching] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState("");
  const [scanSummary, setScanSummary] = useState<ScanSummary | null>(null);
  const [scanMessage, setScanMessage] = useState("");

  const isAdmin = user?.role === "admin";

  const fetchSongs = useCallback(async () => {
    try {
      setError("");
      setIsFetching(true);

      const response = await getAllSongs();

      if (!response.success) {
        throw new Error("Unable to retrieve the music library.");
      }

      setSongs(response.data);

      setSelectedSong((current) => {
        if (!current) return null;
        return response.data.find((song) => song.id === current.id) ?? null;
      });
    } catch {
      setError("Unable to load the music library. Please try again.");
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || !user) return;
    void fetchSongs();
  }, [authLoading, user, fetchSongs]);

  async function handleScan() {
    try {
      setIsScanning(true);
      setError("");
      setScanSummary(null);
      setScanMessage("");

      const response = await scanLibrary();

      setScanSummary(response.summary);
      setScanMessage(response.message);

      await fetchSongs();
    } catch {
      setError(
        "Library scan failed. Check the server logs and music directory configuration.",
      );
    } finally {
      setIsScanning(false);
    }
  }

  const filteredSongs = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return songs;

    return songs.filter((song) => {
      return (
        song.title.toLowerCase().includes(query) ||
        song.performer?.toLowerCase().includes(query) ||
        song.codec?.toLowerCase().includes(query)
      );
    });
  }, [songs, search]);

  const totalDuration = songs.reduce(
    (total, song) => total + song.durationMs,
    0,
  );

  function handlePlay(song: Song) {
    if (currentSong?.id === song.id) {
      togglePlay();
      return;
    }

    void playSong(song);
  }

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-text">
        <p className="text-sm text-text/50">Loading library...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-text">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
        {/* Header */}
        <header className="mb-14 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <a href="/" className="text-xl font-semibold tracking-tight">
              syncropy.
            </a>

            <p className="mt-2 text-sm text-text/50">
              Your music, on your own terms.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/profile"
              className="rounded-lg border border-text/15 px-4 py-2 text-sm transition hover:bg-text/5"
            >
              Profile
            </a>

            <button
              type="button"
              onClick={() => void fetchSongs()}
              disabled={isFetching || isScanning}
              className="rounded-lg border border-text/15 px-4 py-2 text-sm transition hover:bg-text/5 disabled:opacity-40"
            >
              Refresh
            </button>
          </div>
        </header>

        {/* Page title */}
        <section className="mb-10">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Your collection
          </p>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Music library
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-text/55">
                Browse and manage the music indexed by your Syncropy server.
              </p>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => void handleScan()}
                disabled={isScanning || isFetching}
                className="rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isScanning ? "Scanning library..." : "Scan music directory"}
              </button>
            )}
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard label="Total songs" value={songs.length.toLocaleString()} />

          <StatCard
            label="Total listening time"
            value={`${Math.floor(totalDuration / 3600000)}h ${Math.floor(
              (totalDuration % 3600000) / 60000,
            )}m`}
          />

          <StatCard
            label="Library storage"
            value={formatFileSize(
              songs.reduce((total, song) => total + song.fileSizeBytes, 0),
            )}
          />
        </section>

        {/* Scan summary */}
        {scanSummary && (
          <section className="mb-8 rounded-xl border border-text/10 bg-text/[0.03] p-5">
            <div className="mb-4">
              <h2 className="font-medium">{scanMessage}</h2>
              <p className="mt-1 text-xs text-text/50">Scan results</p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              <ScanStat
                label="Discovered"
                value={scanSummary.filesDiscovered}
              />
              <ScanStat label="Added" value={scanSummary.songsAdded} />
              <ScanStat label="Updated" value={scanSummary.songsUpdated} />
              <ScanStat label="Skipped" value={scanSummary.filesSkipped} />
              <ScanStat label="Errors" value={scanSummary.errors} />
            </div>
          </section>
        )}

        {/* Error */}
        {error && (
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-primary">{error}</p>

            <button
              type="button"
              onClick={() => void fetchSongs()}
              className="text-sm font-medium underline underline-offset-4"
            >
              Retry
            </button>
          </div>
        )}

        {/* Search */}
        <section className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">All tracks</h2>
            <p className="mt-1 text-xs text-text/50">
              {filteredSongs.length} of {songs.length} songs
            </p>
          </div>

          <div className="w-full sm:max-w-sm">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, performer, format..."
              className="w-full rounded-xl border border-text/15 bg-transparent px-4 py-3 text-sm outline-none transition placeholder:text-text/35 focus:border-primary"
            />
          </div>
        </section>

        {/* Song list */}
        <section className="overflow-hidden rounded-2xl border border-text/10">
          <div className="hidden grid-cols-[minmax(0,1fr)_120px_100px_110px] gap-4 border-b border-text/10 px-5 py-3 text-xs uppercase tracking-wider text-text/40 md:grid">
            <span>Title</span>
            <span>Format</span>
            <span>Duration</span>
            <span>Size</span>
          </div>

          {isFetching ? (
            <div className="p-12 text-center text-sm text-text/50">
              Loading songs...
            </div>
          ) : filteredSongs.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-20 text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl text-primary">
                ♪
              </div>

              <h3 className="text-lg font-medium">
                {songs.length === 0
                  ? "Your library is empty"
                  : "No matching songs"}
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-text/50">
                {songs.length === 0
                  ? isAdmin
                    ? "Scan your server's music directory to start building your collection."
                    : "There are no indexed songs in the library yet. Ask an administrator to scan the music directory."
                  : "Try searching with another title, performer or audio format."}
              </p>

              {songs.length === 0 && isAdmin && (
                <button
                  type="button"
                  onClick={() => void handleScan()}
                  disabled={isScanning}
                  className="mt-6 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
                >
                  {isScanning ? "Scanning..." : "Scan music directory"}
                </button>
              )}
            </div>
          ) : (
            <div>
              {filteredSongs.map((song, index) => {
                const isSelected = selectedSong?.id === song.id;
                const isCurrentSong = currentSong?.id === song.id;
                const isThisSongPlaying = isCurrentSong && isPlaying;

                return (
                  <div
                    key={song.id}
                    className={`grid w-full grid-cols-1 gap-2 border-b border-text/10 px-5 py-4 transition last:border-b-0 md:grid-cols-[minmax(0,1fr)_120px_100px_110px] md:items-center md:gap-4 ${
                      isSelected ? "bg-primary/[0.07]" : "hover:bg-text/[0.035]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedSong(isSelected ? null : song)
                        }
                        aria-label={`Show details for ${song.title}`}
                        className="flex min-w-0 flex-1 items-center gap-4 text-left"
                      >
                        <span className="w-5 shrink-0 text-xs tabular-nums text-text/35">
                          {index + 1}
                        </span>

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-lg text-secondary">
                          ♪
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {song.title}
                          </p>
                          <p className="mt-1 truncate text-xs text-text/45">
                            {song.performer || "Unknown performer"}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePlay(song)}
                        aria-label={
                          isThisSongPlaying
                            ? `Pause ${song.title}`
                            : `Play ${song.title}`
                        }
                        title={isThisSongPlaying ? "Pause song" : "Play song"}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-white transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        {isThisSongPlaying ? "Ⅱ" : "▶"}
                      </button>
                    </div>

                    <span className="text-xs text-text/55">
                      {song.codec || "Unknown format"}
                    </span>

                    <span className="text-xs tabular-nums text-text/55">
                      {formatDuration(song.durationMs)}
                    </span>

                    <span className="text-xs text-text/55">
                      {formatFileSize(song.fileSizeBytes)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Selected song details */}
        {selectedSong && (
          <section className="mt-8 rounded-2xl border border-text/10 p-6 sm:p-8">
            <div className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="mb-2 text-xs uppercase tracking-wider text-primary">
                  Track information
                </p>

                <h2 className="text-2xl font-semibold">{selectedSong.title}</h2>

                <p className="mt-1 text-sm text-text/50">
                  {selectedSong.performer || "Unknown performer"}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handlePlay(selectedSong)}
                  className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white transition hover:opacity-80"
                >
                  {currentSong?.id === selectedSong.id && isPlaying
                    ? "Pause song"
                    : "Play song"}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedSong(null)}
                  className="text-sm text-text/50 transition hover:text-text"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              <DetailField label="Song ID" value={String(selectedSong.id)} />
              <DetailField
                label="Duration"
                value={formatDuration(selectedSong.durationMs)}
              />
              <DetailField
                label="File size"
                value={formatFileSize(selectedSong.fileSizeBytes)}
              />
              <DetailField
                label="Codec"
                value={selectedSong.codec || "Unknown"}
              />
              <DetailField
                label="Bitrate"
                value={formatBitrate(selectedSong.bitrate)}
              />
              <DetailField
                label="Sample rate"
                value={formatSampleRate(selectedSong.sampleRate)}
              />
              <DetailField
                label="Channels"
                value={
                  selectedSong.channels
                    ? String(selectedSong.channels)
                    : "Unknown"
                }
              />
              <DetailField
                label="Bitrate mode"
                value={selectedSong.bitrateMode || "Unknown"}
              />
              <DetailField
                label="Indexed on"
                value={formatDate(selectedSong.createdAt)}
              />
              <DetailField
                label="Last updated"
                value={formatDate(selectedSong.updatedAt)}
              />
            </div>

            <div className="mt-6 border-t border-text/10 pt-5">
              <p className="mb-2 text-xs uppercase tracking-wider text-text/40">
                Relative file path
              </p>

              <p className="break-all rounded-lg bg-text/[0.04] p-3 font-mono text-xs text-text/65">
                {selectedSong.relativePath}
              </p>
            </div>
          </section>
        )}

        <footer className="mt-12 border-t border-text/10 pt-6 text-xs text-text/40">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>syncropy. — Host. Jam. Repeat.</span>
            <span>Self-hosted music library</span>
          </div>
        </footer>
      </div>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-text/10 p-5">
      <p className="text-xs text-text/45">{label}</p>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

function ScanStat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-text/45">{label}</p>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-text/45">{label}</p>
      <p className="mt-1 break-words text-sm font-medium">{value}</p>
    </div>
  );
}
