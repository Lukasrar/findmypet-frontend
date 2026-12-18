import { apiClient } from "./api";
import type { AuthResponse } from "../types/api";

export interface RegisterRequest {
  name: string;
  username: string;
  email: string;
  phoneNumber: string;
  city: string;
  zipCode: string;
  password: string;
  language: "pt" | "en";
}

export interface LoginRequest {
  email: string;
  password: string;
}

interface BackendUser {
  _id: string;
  username: string;
  name: string;
  email: string;
  phoneNumber: string;
  city: string;
  zipCode: string;
  createdAt: string;
  updatedAt: string;
}

interface SignInResponse {
  accessToken: string;
  refreshToken: string;
  data: BackendUser;
}

function toAuthResponse(response: SignInResponse): AuthResponse {
  const { data } = response;
  return {
    accessToken: response.accessToken,
    refreshToken: response.refreshToken,
    user: {
      id: data._id,
      username: data.username,
      name: data.name,
      email: data.email,
      phone: data.phoneNumber,
      city: data.city,
      postalCode: data.zipCode,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    },
  };
}

export async function register(request: RegisterRequest): Promise<AuthResponse> {
  await apiClient.post<BackendUser>("/auth/signup", request);
  return login({ email: request.email, password: request.password });
}

export async function login(request: LoginRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post<SignInResponse>("/auth/signin", request);
  return toAuthResponse(data);
}
