import { apiClient } from "./api";

export interface TutorProfile {
  id: string;
  username: string;
  name: string;
  email: string;
  phoneNumber: string;
  city: string;
  zipCode: string;
  language: "pt" | "en";
}

export interface UpdateTutorProfileRequest {
  name?: string;
  email?: string;
  phoneNumber?: string;
  city?: string;
  zipCode?: string;
  language?: "pt" | "en";
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

interface BackendTutorProfile {
  _id: string;
  username: string;
  name: string;
  email: string;
  phoneNumber: string;
  city: string;
  zipCode: string;
  language: "pt" | "en";
}

function toTutorProfile(profile: BackendTutorProfile): TutorProfile {
  return {
    id: profile._id,
    username: profile.username,
    name: profile.name,
    email: profile.email,
    phoneNumber: profile.phoneNumber,
    city: profile.city,
    zipCode: profile.zipCode,
    language: profile.language,
  };
}

export async function getTutorProfile(): Promise<TutorProfile> {
  const { data } = await apiClient.get<BackendTutorProfile>("/users/my-data", {
    authenticated: true,
  });
  return toTutorProfile(data);
}

export async function updateTutorProfile(
  request: UpdateTutorProfileRequest,
): Promise<TutorProfile> {
  const { data } = await apiClient.patch<BackendTutorProfile>("/users/my-data", request, {
    authenticated: true,
  });
  return toTutorProfile(data);
}

export async function changePassword(request: ChangePasswordRequest): Promise<void> {
  await apiClient.patch("/users/my-data/password", request, {
    authenticated: true,
  });
}
