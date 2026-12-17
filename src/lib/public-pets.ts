import { apiClient } from "./api";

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

export async function getPublicLostPets(): Promise<PublicLostPet[]> {
  const { data } = await apiClient.get<PublicLostPet[]>("/public/lost-pets");
  return data;
}

export function getPublicPetPhotoUrl(photoId: string): string {
  const baseUrl = apiClient.defaults.baseURL?.replace(/\/$/, "") ?? "";
  return `${baseUrl}/photos/${encodeURIComponent(photoId)}`;
}
