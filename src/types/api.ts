export type PetSpecies = "dog" | "cat";

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state?: string;
  postalCode: string;
  photoUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  species: PetSpecies;
  breed?: string | null;
  birthDate?: string | null;
  description?: string | null;
  photoUrl?: string | null;
  isLost: boolean;
  isArchived: boolean;
  qrCode: {
    code: string;
    active: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface QrScan {
  id: string;
  petId: string;
  scannedAt: string;
  latitude?: number | null;
  longitude?: number | null;
  accuracy?: number | null;
}

export interface PublicPet {
  pet: Pick<
    Pet,
    "name" | "species" | "breed" | "description" | "photoUrl" | "isLost"
  >;
  tutor: {
    name: string;
    city: string;
    state?: string;
    photoUrl?: string | null;
    whatsapp: string;
  };
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}
