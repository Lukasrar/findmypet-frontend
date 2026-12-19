import { apiClient } from "./api";

export interface PublicPetDetails {
  name: string;
  species: "dog" | "cat";
  breed?: string | null;
  sex?: "M" | "F" | null;
  color?: string | null;
  description?: string | null;
  reward?: number | null;
  photoId?: string | null;
  lostSince?: string | null;
  lastSeenLocation?: string | null;
  lastSeenAt?: string | null;
  owner: {
    name: string;
    city: string;
    phoneNumber: string;
  };
}

export interface PublicLostPet {
  name: string;
  species: "dog" | "cat";
  photoId?: string;
  city: string;
  lostSince: string;
  lastSeenLocation?: string | null;
  lastSeenAt?: string | null;
  owner: {
    phoneNumber: string;
  };
}

export interface PublicPetScanLocation {
  latitude: number;
  longitude: number;
}

export async function getPublicPet(code: string): Promise<PublicPetDetails> {
  const { data } = await apiClient.get<PublicPetDetails>(
    `/public/pets/${encodeURIComponent(code)}`,
  );
  return data;
}

export async function registerPublicPetScan(
  code: string,
  location?: PublicPetScanLocation,
): Promise<void> {
  await apiClient.post(
    `/public/pets/${encodeURIComponent(code)}/qr-scan`,
    location ?? {},
  );
}

export async function getPublicLostPets(): Promise<PublicLostPet[]> {
  const { data } = await apiClient.get<PublicLostPet[]>("/public/lost-pets");
  return data;
}

export function getPublicPetPhotoUrl(photoId: string): string {
  const baseUrl = apiClient.defaults.baseURL?.replace(/\/$/, "") ?? "";
  return `${baseUrl}/photos/${encodeURIComponent(photoId)}`;
}
