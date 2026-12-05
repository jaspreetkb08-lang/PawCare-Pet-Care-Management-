export interface PetResponse {
  id: number;
  ownerId: number;
  ownerName: string;
  name: string;
  species: string;
  breed: string | null;
  ageYears: number | null;
  weightKg: number | null;
  medicalNotes: string | null;
  createdAt: string;
}

export interface PetRequest {
  name: string;
  species: string;
  breed: string | null;
  ageYears: number | null;
  weightKg: number | null;
  medicalNotes: string | null;
}
