export interface PlaybackTokenResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    expiresIn: number;
    streamUrl: string;
  };
}
