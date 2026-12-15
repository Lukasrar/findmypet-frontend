import axios from "axios";

declare module "axios" {
  interface AxiosRequestConfig {
    authenticated?: boolean;
  }

  interface InternalAxiosRequestConfig {
    authenticated?: boolean;
  }
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";
const TOKEN_STORAGE_KEY = "fyndmypet_access_token";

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

export function getAccessToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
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
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      setAccessToken(null);
      if (window.location.pathname !== "/entrar") {
        window.location.assign("/entrar");
      }
    }

    return Promise.reject(error);
  },
);
