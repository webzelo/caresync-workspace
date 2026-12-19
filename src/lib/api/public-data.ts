import { z } from "zod";

export type PublicTaxonomy = {
  departments: string[];
  cities: string[];
};

export type DoctorSearchFilters = {
  name?: string;
  department?: string;
  city?: string;
};

export type DoctorSearchResponse = {
  total: number;
};

const featuredDoctorSchema = z.object({
  id: z.union([z.string(), z.number()]).transform((value) => String(value)),
  name: z.string().trim().min(1),
  specialization: z.string().trim().min(1),
  qualifications: z
    .union([z.array(z.string().trim().min(1)), z.string().trim().min(1)])
    .transform((value) => (Array.isArray(value) ? value : [value])),
  experienceYears: z.number().int().nonnegative(),
  consultationFee: z.number().nonnegative(),
  currency: z.string().trim().min(1).optional().default("BDT"),
  imageUrl: z.string().trim().min(1).nullish(),
  profileUrl: z.string().trim().min(1).nullish(),
  verified: z.boolean().optional().default(true),
});

export type FeaturedDoctor = z.infer<typeof featuredDoctorSchema>;

export type FeaturedDoctorsResult = {
  doctors: FeaturedDoctor[];
  available: boolean;
};

export const fallbackTaxonomy: PublicTaxonomy = {
  departments: [
    "Cardiology",
    "Neurology",
    "Pediatrics",
    "Dermatology",
    "Orthopedics",
    "General Medicine",
  ],
  cities: [
    "Dhaka",
    "Chattogram",
    "Sylhet",
    "Rajshahi",
    "Khulna",
    "Barishal",
    "Rangpur",
    "Mymensingh",
  ],
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

async function readStringArray(response: Response): Promise<string[]> {
  if (!response.ok) {
    throw new Error(`Taxonomy request failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  const values = Array.isArray(payload) ? payload : asRecord(payload)?.data;

  if (!Array.isArray(values)) {
    return [];
  }

  return values.filter(
    (value): value is string => typeof value === "string" && value.trim().length > 0,
  );
}

function readTotal(payload: unknown): number | null {
  if (typeof payload === "number") {
    return payload;
  }

  const record = asRecord(payload);
  if (!record) {
    return null;
  }

  if (typeof record.total === "number") {
    return record.total;
  }

  const meta = asRecord(record.meta);
  if (meta && typeof meta.total === "number") {
    return meta.total;
  }

  return Array.isArray(record.data) ? record.data.length : null;
}

export async function getPublicTaxonomy(signal?: AbortSignal): Promise<PublicTaxonomy> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return fallbackTaxonomy;
  }

  try {
    const [departments, cities] = await Promise.all([
      fetch(`${baseUrl}/api/v1/departments`, { cache: "no-store", signal }).then(readStringArray),
      fetch(`${baseUrl}/api/v1/cities`, { cache: "no-store", signal }).then(readStringArray),
    ]);

    return {
      departments: departments.length > 0 ? departments : fallbackTaxonomy.departments,
      cities: cities.length > 0 ? cities : fallbackTaxonomy.cities,
    };
  } catch {
    return fallbackTaxonomy;
  }
}

export async function getFeaturedDoctors(
  signal?: AbortSignal,
): Promise<FeaturedDoctorsResult> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return { doctors: [], available: false };
  }

  const response = await fetch(`${baseUrl}/api/v1/doctors/featured`, {
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Featured doctors request failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  const raw = Array.isArray(payload) ? payload : asRecord(payload)?.data;
  const parsed = z.array(featuredDoctorSchema).safeParse(raw);

  return { doctors: parsed.success ? parsed.data : [], available: true };
}

export async function searchDoctors(
  filters: DoctorSearchFilters,
  signal?: AbortSignal,
): Promise<DoctorSearchResponse | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return null;
  }

  const params = new URLSearchParams();
  if (filters.name) {
    params.set("name", filters.name);
  }
  if (filters.department) {
    params.set("department", filters.department);
  }
  if (filters.city) {
    params.set("city", filters.city);
  }

  const query = params.toString();

  try {
    const response = await fetch(
      `${baseUrl}/api/v1/doctors/search${query ? `?${query}` : ""}`,
      { cache: "no-store", signal },
    );

    if (!response.ok) {
      return null;
    }

    const total = readTotal(await response.json());
    return total === null ? null : { total };
  } catch {
    return null;
  }
}
