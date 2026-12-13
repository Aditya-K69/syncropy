import { api } from "@/lib/api";
import type { PlaybackTokenResponse } from "@/types/streaming";

export async function getPlaybackToken(
  songId: number,
): Promise<PlaybackTokenResponse> {
  const response = await api.post<PlaybackTokenResponse>(
    `/streaming/songs/${songId}/token`,
  );

  return response.data;
}
