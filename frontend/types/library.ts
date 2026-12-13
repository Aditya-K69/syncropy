export interface Song {
  id: number;
  title: string;
  performer: string | null;
  relativePath: string;
  durationMs: number;
  fileSizeBytes: number;
  codec: string | null;
  bitrateMode: string | null;
  bitrate: number | null;
  sampleRate: number | null;
  channels: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface SongsResponse {
  success: boolean;
  count: number;
  data: Song[];
}

export interface SongResponse {
  success: boolean;
  data: Song;
}

export interface ScanSummary {
  filesDiscovered: number;
  songsAdded: number;
  songsUpdated: number;
  filesSkipped: number;
  errors: number;
}

export interface ScanResponse {
  success: boolean;
  message: string;
  summary: ScanSummary;
}
