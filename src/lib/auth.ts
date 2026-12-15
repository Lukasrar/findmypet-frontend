import { apiRequest } from "./api";
import type { AuthResponse } from "../types/api";

export interface RegisterRequest {
  name: string;
  username: string;
  email: string;
  phone: string;
  city: string;
  postalCode: string;
  password: string;
  photo?: File;
}

export interface LoginRequest {
  identifier: string;
  password: string;
}

export function register(request: RegisterRequest) {
  const body = new FormData();
  body.set("name", request.name);
  body.set("username", request.username);
  body.set("email", request.email);
  body.set("phone", request.phone);
  body.set("city", request.city);
  body.set("postalCode", request.postalCode);
  body.set("password", request.password);
  if (request.photo) body.set("photo", request.photo);

  return apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body,
  });
}

export function login(request: LoginRequest) {
  return apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: {
      identifier: request.identifier,
      password: request.password,
    },
  });
}
