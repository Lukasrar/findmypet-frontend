import { apiClient } from "./api";

interface BackendPetRecord {
  _id: string;
  owner: string;
  name: string;
  species: "dog" | "cat";
  breed?: string | null;
  description?: string | null;
  photoUrl?: string | null;
  qrCode?: {
    code: string;
    active: boolean;
  };
  lastLocation?: {
    latitude: number;
    longitude: number;
  } | null;
  archivedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PetListItem {
  id: string;
  ownerId: string;
  name: string;
  species: "dog" | "cat";
  breed?: string | null;
  description?: string | null;
  photoUrl?: string | null;
  isArchived: boolean;
  qrCode?: {
    code: string;
    active: boolean;
  };
  lastLocation?: {
    latitude: number;
    longitude: number;
  } | null;
  createdAt: string;
  updatedAt: string;
}

function toPetListItem(pet: BackendPetRecord): PetListItem {
  return {
    id: pet._id,
    ownerId: pet.owner,
    name: pet.name,
    species: pet.species,
    breed: pet.breed,
    description: pet.description,
    photoUrl: pet.photoUrl,
    isArchived: Boolean(pet.archivedAt),
    qrCode: pet.qrCode,
    lastLocation: pet.lastLocation,
    createdAt: pet.createdAt,
    updatedAt: pet.updatedAt,
  };
}

export async function getPets(): Promise<PetListItem[]> {
  const [activeResponse, archivedResponse] = await Promise.all([
    apiClient.get<BackendPetRecord[]>("/pets", { authenticated: true }),
    apiClient.get<BackendPetRecord[]>("/pets", {
      authenticated: true,
      params: { archived: true },
    }),
  ]);
  return [...activeResponse.data, ...archivedResponse.data].map(toPetListItem);
}
