
import { z } from "zod";

// =====================================================
// 1. PUBLIC TAXONOMY TYPES
// =====================================================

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

// =====================================================
// 2. MEDICAL DEPARTMENT TYPES
// =====================================================

export type PublicDepartment = {
  _id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  specialistCount: number;
};

const publicDepartmentSchema = z.object({
  _id: z.union([z.string(), z.number()]).transform(String),
  name: z.string().trim().min(1),
  slug: z.string().trim().min(1),
  description: z.string().nullish(),
  icon: z.string().nullish(),
  specialistCount: z.number().int().nonnegative(),
});

// =====================================================
// 3. FEATURED DOCTOR TYPES
// =====================================================

const featuredDoctorSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  name: z.string().trim().min(1),
  specialization: z.string().trim().min(1),
  qualifications: z
    .union([
      z.array(z.string().trim().min(1)),
      z.string().trim().min(1),
    ])
    .transform((value) =>
      Array.isArray(value) ? value : [value],
    ),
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

// =====================================================
// 4. TRUST METRICS TYPES
// =====================================================

export type PublicStatistics = {
  verifiedSpecialists: number;
  activeClinics: number;
  completedConsultations: number;
  averagePatientRating: number | null;
  publishedReviews: number;
};

const publicStatisticsSchema = z.object({
  verifiedSpecialists: z.number().int().nonnegative(),
  activeClinics: z.number().int().nonnegative(),
  completedConsultations: z.number().int().nonnegative(),
  averagePatientRating: z.number().min(0).max(5).nullable(),
  publishedReviews: z.number().int().nonnegative(),
});

// =====================================================
// 5. PATIENT TESTIMONIAL TYPES
// =====================================================

export type PublicTestimonial = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string | null;
  doctorName: string;
  patientLabel: string;
};

const publicTestimonialSchema = z.object({
  _id: z.union([z.string(), z.number()]).transform(String),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1),
  createdAt: z.string().nullish().transform((value) => value ?? null),
  doctorName: z.string().trim().min(1),
  patientLabel: z.string().trim().min(1),
});

// =====================================================
// 6. FALLBACK TAXONOMY
// Used by existing doctor search dropdowns only.
// =====================================================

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

// =====================================================
// 7. COMMON API RESPONSE HELPERS
// =====================================================

function asRecord(
  value: unknown,
): Record<string, unknown> | null {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}

function getResponseData(payload: unknown): unknown {
  const record = asRecord(payload);

  return record && "data" in record
    ? record.data
    : payload;
}

async function readStringArray(
  response: Response,
): Promise<string[]> {
  if (!response.ok) {
    throw new Error(
      `Taxonomy request failed with status ${response.status}`,
    );
  }

  const payload: unknown = await response.json();
  const values = getResponseData(payload);

  if (!Array.isArray(values)) {
    return [];
  }

  return values.flatMap((value): string[] => {
    if (typeof value === "string" && value.trim()) {
      return [value.trim()];
    }

    const item = asRecord(value);

    return typeof item?.name === "string" && item.name.trim()
      ? [item.name.trim()]
      : [];
  });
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

  const data = getResponseData(payload);

  return Array.isArray(data) ? data.length : null;
}

// =====================================================
// 8. MEDICAL DEPARTMENT CARDS API
// GET /api/v1/departments
// =====================================================

export type PublicDepartmentsResult = {
  departments: PublicDepartment[];
  available: boolean;
};

export async function getPublicDepartmentCards(
  signal?: AbortSignal,
): Promise<PublicDepartmentsResult> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return { departments: [], available: false };
  }

  const response = await fetch(`${baseUrl}/api/v1/departments`, {
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Departments request failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  const parsed = z.array(publicDepartmentSchema).safeParse(getResponseData(payload));

  if (!parsed.success) {
    throw new Error("Invalid department API response");
  }

  return { departments: parsed.data, available: true };
}

// =====================================================
// 9. DOCTOR SEARCH TAXONOMY API
// =====================================================

export async function getPublicDepartments(
  signal?: AbortSignal,
): Promise<string[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return fallbackTaxonomy.departments;
  }

  try {
    const departments = await fetch(
      `${baseUrl}/api/v1/departments`,
      {
        cache: "no-store",
        signal,
      },
    ).then(readStringArray);

    return departments.length > 0
      ? departments
      : fallbackTaxonomy.departments;
  } catch {
    return fallbackTaxonomy.departments;
  }
}

export async function getPublicCities(
  signal?: AbortSignal,
): Promise<string[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return fallbackTaxonomy.cities;
  }

  try {
    const cities = await fetch(
      `${baseUrl}/api/v1/cities`,
      {
        cache: "no-store",
        signal,
      },
    ).then(readStringArray);

    return cities.length > 0
      ? cities
      : fallbackTaxonomy.cities;
  } catch {
    return fallbackTaxonomy.cities;
  }
}

export async function getPublicTaxonomy(
  signal?: AbortSignal,
): Promise<PublicTaxonomy> {
  const [departments, cities] = await Promise.all([
    getPublicDepartments(signal),
    getPublicCities(signal),
  ]);

  return {
    departments,
    cities,
  };
}

// =====================================================
// 10. FEATURED DOCTORS API
// GET /api/v1/doctors/featured
// =====================================================

export async function getFeaturedDoctors(
  signal?: AbortSignal,
): Promise<FeaturedDoctorsResult> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return {
      doctors: [],
      available: false,
    };
  }

  const response = await fetch(
    `${baseUrl}/api/v1/doctors/featured`,
    {
      cache: "no-store",
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(
      `Featured doctors request failed with status ${response.status}`,
    );
  }

  const payload: unknown = await response.json();

  const parsed = z
    .array(featuredDoctorSchema)
    .safeParse(getResponseData(payload));

  return {
    doctors: parsed.success ? parsed.data : [],
    available: true,
  };
}

// =====================================================
// 11. DOCTOR SEARCH API
// GET /api/v1/doctors/search
// =====================================================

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
      {
        cache: "no-store",
        signal,
      },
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

// =====================================================
// 12. TRUST METRICS API
// GET /api/v1/public/statistics
// =====================================================

export type PublicStatisticsResult = {
  statistics: PublicStatistics | null;
  available: boolean;
};

export async function getPublicStatistics(
  signal?: AbortSignal,
): Promise<PublicStatisticsResult> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return { statistics: null, available: false };
  }

  const response = await fetch(`${baseUrl}/api/v1/public/statistics`, {
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Statistics request failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  const parsed = publicStatisticsSchema.safeParse(getResponseData(payload));

  if (!parsed.success) {
    throw new Error("Invalid homepage statistics response");
  }

  return { statistics: parsed.data, available: true };
}

// =====================================================
// 13. PATIENT TESTIMONIALS API
// GET /api/v1/public/testimonials
// =====================================================

export type PublicTestimonialsResult = {
  testimonials: PublicTestimonial[];
  available: boolean;
};

export async function getPublicTestimonials(
  signal?: AbortSignal,
  limit = 6,
): Promise<PublicTestimonialsResult> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return { testimonials: [], available: false };
  }

  const safeLimit = Math.min(12, Math.max(1, Math.floor(limit)));

  const response = await fetch(
    `${baseUrl}/api/v1/public/testimonials?limit=${safeLimit}`,
    {
      cache: "no-store",
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(`Testimonials request failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  const parsed = z.array(publicTestimonialSchema).safeParse(getResponseData(payload));

  if (!parsed.success) {
    throw new Error("Invalid patient testimonials response");
  }

  return { testimonials: parsed.data, available: true };
}

