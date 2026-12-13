"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { Song } from "@/types/library";
import { getPlaybackToken } from "@/lib/streaming";

interface PlayerContextValue {
  currentSong: Song | null;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  error: string | null;
  playSong: (song: Song) => Promise<void>;
  togglePlay: () => Promise<void>;
  seek: (seconds: number) => Promise<void>;
  setVolume: (value: number) => void;
  stop: () => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:6969";

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentSongRef = useRef<Song | null>(null);
  const requestIdRef = useRef(0);
  const retryingRef = useRef(false);
  const wasPlayingBeforeRefreshRef = useRef(false);

  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [error, setError] = useState<string | null>(null);

  const makeStreamUrl = useCallback(async (songId: number) => {
    const response = await getPlaybackToken(songId);
    if (!response.success || !response.data?.streamUrl) {
      throw new Error(response.message || "Could not authorize playback.");
    }

    return new URL(response.data.streamUrl, API_URL).toString();
  }, []);

  const loadSongAt = useCallback(
    async (song: Song, position = 0, shouldPlay = true) => {
      const audio = audioRef.current;
      if (!audio) return;

      const requestId = ++requestIdRef.current;
      setIsLoading(true);
      setError(null);

      try {
        const streamUrl = await makeStreamUrl(song.id);
        if (requestId !== requestIdRef.current) return;

        currentSongRef.current = song;
        setCurrentSong(song);

        audio.src = streamUrl;
        audio.load();

        const restorePositionAndPlay = async () => {
          if (requestId !== requestIdRef.current) return;

          if (position > 0 && Number.isFinite(audio.duration)) {
            audio.currentTime = Math.min(position, Math.max(0, audio.duration - 0.25));
          }

          if (shouldPlay) {
            try {
              await audio.play();
            } catch {
              setError("Playback was blocked by the browser. Press play to try again.");
            }
          }
          setIsLoading(false);
        };

        if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) {
          await restorePositionAndPlay();
        } else {
          const onLoaded = () => {
            audio.removeEventListener("loadedmetadata", onLoaded);
            void restorePositionAndPlay();
          };
          audio.addEventListener("loadedmetadata", onLoaded);
        }
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        console.error("Unable to start playback:", err);
        setIsLoading(false);
        setIsPlaying(false);
        setError(
          err instanceof Error ? err.message : "Unable to play this song.",
        );
      }
    },
    [makeStreamUrl],
  );

  const playSong = useCallback(
    async (song: Song) => {
      retryingRef.current = false;
      await loadSongAt(song, 0, true);
    },
    [loadSongAt],
  );

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !currentSongRef.current) return;

    setError(null);

    if (audio.paused) {
      try {
        await audio.play();
      } catch (err) {
        console.error("Playback failed:", err);
        setError("Unable to resume playback. Try selecting the song again.");
      }
    } else {
      audio.pause();
    }
  }, []);

  const seek = useCallback(
    async (seconds: number) => {
      const audio = audioRef.current;
      const song = currentSongRef.current;
      if (!audio || !song || !Number.isFinite(seconds)) return;

      const target = Math.max(0, Math.min(seconds, duration || seconds));
      const wasPlaying = !audio.paused;

      // A new URL refreshes the short-lived playback token before a seek.
      await loadSongAt(song, target, wasPlaying);
    },
    [duration, loadSongAt],
  );

  const setVolume = useCallback((value: number) => {
    const next = Math.max(0, Math.min(1, value));
    if (audioRef.current) audioRef.current.volume = next;
    setVolumeState(next);
  }, []);

  const stop = useCallback(() => {
    requestIdRef.current += 1;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    currentSongRef.current = null;
    setCurrentSong(null);
    setIsPlaying(false);
    setIsLoading(false);
    setCurrentTime(0);
    setDuration(0);
    setError(null);
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.volume = volume;
    audioRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onDurationChange = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    // A media element cannot expose the HTTP status. On a media error, try
    // one fresh playback URL and restore the position. A second failure is
    // surfaced instead of retrying forever.
    const onError = () => {
      const song = currentSongRef.current;
      if (!song || retryingRef.current) {
        setIsLoading(false);
        setIsPlaying(false);
        setError("Audio could not be loaded. Check the file and server logs.");
        return;
      }

      retryingRef.current = true;
      wasPlayingBeforeRefreshRef.current = !audio.paused;
      const position = audio.currentTime || currentTime;
      void loadSongAt(song, position, wasPlayingBeforeRefreshRef.current).then(
        () => {
          // The next independent media error is not retried indefinitely.
        },
      );
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("loadedmetadata", onDurationChange);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("loadedmetadata", onDurationChange);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audioRef.current = null;
    };
    // The audio instance is created once. currentTime is read from the media
    // element during recovery; this effect intentionally does not re-run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        isLoading,
        currentTime,
        duration,
        volume,
        error,
        playSong,
        togglePlay,
        seek,
        setVolume,
        stop,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error("usePlayer must be used inside PlayerProvider.");
  }
  return context;
}
