export type PublicDoctor = {
  id: string;
  name: string;
  specialization: string;
  qualifications: string[];
  experienceYears: number;
  consultationFee: number;
  currency: string;
  location?: string;
  imageUrl?: string | null;
  profileUrl?: string | null;
  verified: boolean;
};
