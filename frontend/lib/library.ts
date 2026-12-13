import { api } from "@/lib/api";

import type {
  SongsResponse,
  SongResponse,
  ScanResponse,
} from "@/types/library";

export async function getAllSongs(): Promise<SongsResponse> {
  const response = await api.get<SongsResponse>("/library/songs");
  return response.data;
}

export async function getSongById(id: number): Promise<SongResponse> {
  const response = await api.get<SongResponse>(`/library/songs/${id}`);
  return response.data;
}

export async function scanLibrary(): Promise<ScanResponse> {
  const response = await api.post<ScanResponse>("/library/scan", {
    force: false,
  });

  return response.data;
}
