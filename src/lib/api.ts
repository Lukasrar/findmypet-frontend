import axios from "axios";

declare module "axios" {
  interface AxiosRequestConfig {
    authenticated?: boolean;
    _retry?: boolean;
  }

  interface InternalAxiosRequestConfig {
    authenticated?: boolean;
    _retry?: boolean;
  }
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";
const TOKEN_STORAGE_KEY = "fyndmypet_access_token";
const REFRESH_TOKEN_STORAGE_KEY = "fyndmypet_refresh_token";
let refreshPromise: Promise<string> | null = null;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

export function setAccessToken(token: string | null) {
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function setRefreshToken(token: string | null) {
  if (token) {
    window.localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
  }
}

export function getRefreshToken() {
  return window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
}

export function clearSession() {
  setAccessToken(null);
  setRefreshToken(null);
}

export function getAccessToken() {
  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return null;

  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return token;

    const payload = JSON.parse(
      window.atob(payloadPart.replace(/-/g, "+").replace(/_/g, "/")),
    ) as { exp?: number };

    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      setAccessToken(null);
      return null;
    }
  } catch {
    // Keep opaque tokens usable; only clear a token if the server rejects it.
  }

  return token;
}

apiClient.interceptors.request.use((config) => {
  if (config.authenticated) {
    const token = getAccessToken();
    if (token) config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    if (!error.config?.authenticated || error.config._retry) {
      return Promise.reject(error);
    }

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearSession();
      if (window.location.pathname !== "/entrar") {
        window.location.assign("/entrar");
      }
      return Promise.reject(error);
    }

    try {
      refreshPromise ??= apiClient
        .post<{ accessToken: string }>("/auth/refresh", { refreshToken })
        .then(({ data }) => {
          setAccessToken(data.accessToken);
          return data.accessToken;
        })
        .finally(() => {
          refreshPromise = null;
        });

      const accessToken = await refreshPromise;
      error.config._retry = true;
      error.config.headers.set("Authorization", `Bearer ${accessToken}`);
      return apiClient(error.config);
    } catch {
      clearSession();
      if (window.location.pathname !== "/entrar") {
        window.location.assign("/entrar");
      }
      return Promise.reject(error);
    }
  },
);
