import axios, { type InternalAxiosRequestConfig } from "axios";

import {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
  notifyAuthExpired,
} from "./auth";

import type { ApiResponse, RefreshResponse } from "@/types/auth";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:6969";

// Normal API client
export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Separate client for refresh requests.
// This prevents refresh requests from triggering the normal interceptor.
const refreshApi = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Shared refresh promise.
// Multiple failed requests will wait for the same refresh operation.
let refreshPromise: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = refreshApi
      .post<ApiResponse<RefreshResponse>>("/auth/refresh")
      .then((response) => {
        const newToken = response.data.data.accessToken;

        if (!newToken) {
          throw new Error("Refresh response did not contain an access token");
        }

        setAccessToken(newToken);

        return newToken;
      })
      .catch((error) => {
        clearAccessToken();
        notifyAuthExpired();

        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

// Attach access token to outgoing requests.
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Handle expired access tokens.
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config as RetryConfig | undefined;

    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // Do not refresh requests that are already authentication operations.
    const excludedEndpoints = [
      "/auth/login",
      "/auth/register",
      "/auth/refresh",
      "/auth/logout",
    ];

    if (
      excludedEndpoints.some((endpoint) =>
        originalRequest.url?.includes(endpoint),
      )
    ) {
      return Promise.reject(error);
    }

    // Prevent infinite retry loops.
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    // There is no access token to refresh from a normal authenticated request.
    if (!getAccessToken()) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newToken = await refreshAccessToken();

      originalRequest.headers.set("Authorization", `Bearer ${newToken}`);

      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);
