export interface VeterinarianDto {
  id: number;
  fullName: string;
  credentials: string | null;
  specialty: string | null;
  experience: string | null;
  availability: string | null;
  bio: string | null;
  initials: string;
}
