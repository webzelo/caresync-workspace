
import { z } from "zod";

// =====================================================
// 1. PUBLIC TAXONOMY TYPES
// =====================================================

export type PublicTaxonomy = {
  departments: string[];
  cities: string[];
};

export type DoctorSort =
  | "recommended"
  | "fee-asc"
  | "fee-desc"
  | "rating-desc"
  | "experience-desc"
  | "name-asc";

export type DoctorSearchFilters = {
  name?: string;
  department?: string;
  city?: string;
  minFee?: number;
  maxFee?: number;
  sort?: DoctorSort;
  page?: number;
  limit?: number;
};

export type DoctorSearchMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export const DOCTOR_SORT_OPTIONS: ReadonlyArray<{
  value: DoctorSort;
  label: string;
}> = [
  { value: "recommended", label: "Recommended" },
  { value: "fee-asc", label: "Fee: low to high" },
  { value: "fee-desc", label: "Fee: high to low" },
  { value: "rating-desc", label: "Highest rated" },
  { value: "experience-desc", label: "Most experienced" },
  { value: "name-asc", label: "Name: A to Z" },
];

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

const doctorCardSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  name: z.string().trim().min(1),
  specialization: z.string().trim().min(1),
  qualifications: z
    .union([
      z.array(z.string().trim().min(1)),
      z.string().trim().min(1),
    ])
    .transform((value) => (Array.isArray(value) ? value : [value])),
  experienceYears: z.number().int().nonnegative(),
  ratingAverage: z.number().min(0).max(5).optional().default(0),
  ratingCount: z.number().int().nonnegative().optional().default(0),
  consultationFee: z.number().nonnegative(),
  currency: z.string().trim().min(1).optional().default("BDT"),
  location: z.string().trim().min(1).nullish(),
  imageUrl: z.string().trim().min(1).nullish(),
  profileUrl: z.string().trim().min(1).nullish(),
  verified: z.boolean().optional().default(true),
});

const doctorDetailSchema = doctorCardSchema.extend({
  bio: z.string().trim().nullish(),
  specialties: z.array(z.string().trim().min(1)).optional().default([]),
  consultationModes: z.array(z.string().trim().min(1)).optional().default([]),
  clinicName: z.string().trim().nullish(),
  clinicAddress: z.string().trim().nullish(),
});

const doctorSearchMetaSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().default(12),
  total: z.number().int().nonnegative().default(0),
  totalPages: z.number().int().nonnegative().default(1),
});

export type FeaturedDoctor = z.infer<typeof doctorCardSchema>;
export type Specialist = FeaturedDoctor;
export type DoctorDetail = z.infer<typeof doctorDetailSchema>;

export type FeaturedDoctorsResult = {
  doctors: FeaturedDoctor[];
  available: boolean;
};

export type SpecialistSearchResult = {
  doctors: Specialist[];
  meta: DoctorSearchMeta | null;
  available: boolean;
};

export type DoctorDetailResult = {
  doctor: DoctorDetail | null;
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

function readParamValue(
  value: string | string[] | undefined,
): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

function readParamNumber(
  value: string | string[] | undefined,
  minimum: number,
  maximum?: number,
): number | undefined {
  const raw = readParamValue(value);
  if (!raw) {
    return undefined;
  }

  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < minimum) {
    return undefined;
  }

  return maximum === undefined ? parsed : Math.min(parsed, maximum);
}

export function parseDoctorSearchFilters(
  params: Record<string, string | string[] | undefined>,
): DoctorSearchFilters {
  const sort = readParamValue(params.sort);
  const isSupportedSort = DOCTOR_SORT_OPTIONS.some(
    (option) => option.value === sort,
  );
  const minFee = readParamNumber(params.minFee, 0);
  const maxFee = readParamNumber(params.maxFee, 0);

  return {
    name: readParamValue(params.name),
    department: readParamValue(params.department),
    city: readParamValue(params.city),
    minFee,
    maxFee: maxFee !== undefined && minFee !== undefined && maxFee < minFee
      ? undefined
      : maxFee,
    sort: isSupportedSort ? (sort as DoctorSort) : undefined,
    page: readParamNumber(params.page, 1) ?? 1,
    limit: readParamNumber(params.limit, 1, 50) ?? 9,
  };
}

export function buildDoctorSearchQuery(filters: DoctorSearchFilters): string {
  const params = new URLSearchParams();

  const setText = (key: string, value: string | undefined) => {
    if (value?.trim()) {
      params.set(key, value.trim());
    }
  };
  const setNumber = (key: string, value: number | undefined) => {
    if (typeof value === "number" && Number.isFinite(value)) {
      params.set(key, String(value));
    }
  };

  setText("name", filters.name);
  setText("department", filters.department);
  setText("city", filters.city);
  setNumber("minFee", filters.minFee);
  setNumber("maxFee", filters.maxFee);
  if (filters.sort) {
    params.set("sort", filters.sort);
  }
  setNumber("page", filters.page);
  setNumber("limit", filters.limit);

  return params.toString();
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
    .array(doctorCardSchema)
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

export async function searchSpecialists(
  filters: DoctorSearchFilters,
  signal?: AbortSignal,
): Promise<SpecialistSearchResult> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return { doctors: [], meta: null, available: false };
  }

  const query = buildDoctorSearchQuery(filters);
  const response = await fetch(
    `${baseUrl}/api/v1/doctors/search${query ? `?${query}` : ""}`,
    {
      cache: "no-store",
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(`Doctor search failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  const doctors = z
    .array(doctorCardSchema)
    .safeParse(getResponseData(payload));
  const meta = doctorSearchMetaSchema.safeParse(asRecord(payload)?.meta);

  if (!doctors.success) {
    throw new Error("Invalid doctor search response");
  }

  return {
    doctors: doctors.data,
    meta: meta.success ? meta.data : null,
    available: true,
  };
}

export async function getDoctorById(
  doctorId: string,
  signal?: AbortSignal,
): Promise<DoctorDetailResult> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return { doctor: null, available: false };
  }

  const response = await fetch(
    `${baseUrl}/api/v1/doctors/${encodeURIComponent(doctorId)}`,
    {
      cache: "no-store",
      signal,
    },
  );

  if (response.status === 400 || response.status === 404) {
    return { doctor: null, available: true };
  }
  if (!response.ok) {
    throw new Error(`Doctor detail request failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  const parsed = doctorDetailSchema.safeParse(getResponseData(payload));

  if (!parsed.success) {
    throw new Error("Invalid doctor detail response");
  }

  return { doctor: parsed.data, available: true };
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

