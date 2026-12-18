import { apiClient } from "./api";

export type PetSex = "M" | "F";
export type PetSize = "S" | "M" | "L" | "XL";

export interface PetWriteRequest {
  name: string;
  species: "dog" | "cat";
  breed?: string;
  sex: PetSex;
  yearsOld?: number;
  size?: PetSize;
  color: string;
  description?: string;
  reward?: number;
}

interface BackendPetRecord {
  _id: string;
  owner: string;
  name: string;
  species: "dog" | "cat";
  breed?: string | null;
  sex?: PetSex;
  yearsOld?: number;
  size?: PetSize;
  color?: string;
  description?: string | null;
  reward?: number;
  photoId?: string | null;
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
  sex?: PetSex;
  yearsOld?: number;
  size?: PetSize;
  color?: string;
  description?: string | null;
  reward?: number;
  photoId?: string | null;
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

export interface PetDetails extends PetListItem {
  sex?: PetSex;
  yearsOld?: number;
  size?: PetSize;
  color?: string;
  reward?: number;
}

function toPetListItem(pet: BackendPetRecord): PetListItem {
  return {
    id: pet._id,
    ownerId: pet.owner,
    name: pet.name,
    species: pet.species,
    breed: pet.breed,
    sex: pet.sex,
    yearsOld: pet.yearsOld,
    size: pet.size,
    color: pet.color,
    description: pet.description,
    reward: pet.reward,
    photoId: pet.photoId,
    photoUrl: pet.photoUrl,
    isArchived: Boolean(pet.archivedAt),
    qrCode: pet.qrCode,
    lastLocation: pet.lastLocation,
    createdAt: pet.createdAt,
    updatedAt: pet.updatedAt,
  };
}

export async function getPet(id: string): Promise<PetDetails> {
  const { data } = await apiClient.get<BackendPetRecord>(
    `/pets/${encodeURIComponent(id)}`,
    { authenticated: true },
  );
  return toPetListItem(data);
}

export async function createPet(request: PetWriteRequest): Promise<PetDetails> {
  const { data } = await apiClient.post<BackendPetRecord>("/pets", request, {
    authenticated: true,
  });
  return toPetListItem(data);
}

export async function updatePet(id: string, request: PetWriteRequest): Promise<PetDetails> {
  const { data } = await apiClient.patch<BackendPetRecord>(
    `/pets/${encodeURIComponent(id)}`,
    request,
    { authenticated: true },
  );
  return toPetListItem(data);
}

export async function uploadPetPhoto(id: string, photo: File): Promise<void> {
  const formData = new FormData();
  formData.append("photo", photo);
  await apiClient.post(
    `/pets/${encodeURIComponent(id)}/photo`,
    formData,
    { authenticated: true },
  );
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
