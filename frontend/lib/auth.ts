let accessToken: string | null = null;

type AuthExpirationListener = () => void;

const expirationListeners = new Set<AuthExpirationListener>();

export function setAccessToken(token: string): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function clearAccessToken(): void {
  accessToken = null;
}

export function notifyAuthExpired(): void {
  for (const listener of expirationListeners) {
    listener();
  }
}

export function subscribeToAuthExpiration(
  listener: AuthExpirationListener,
): () => void {
  expirationListeners.add(listener);

  return () => {
    expirationListeners.delete(listener);
  };
}
