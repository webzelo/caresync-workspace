
import { z } from "zod";

// ------------------------------------------
// PUBLIC TAXONOMY TYPES
// ------------------------------------------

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

// ------------------------------------------
// DEPARTMENT TYPES
// ------------------------------------------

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

// ------------------------------------------
// FEATURED DOCTOR TYPES
// ------------------------------------------

const featuredDoctorSchema = z.object({
  id: z.union([z.string(), z.number()]).transform((value) => String(value)),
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

// ------------------------------------------
// FALLBACK TAXONOMY
// Used only by existing search dropdowns.
// ------------------------------------------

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

// ------------------------------------------
// API RESPONSE HELPERS
// ------------------------------------------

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

// Supports both string arrays and department objects.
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

// ------------------------------------------
// PUBLIC DEPARTMENT CARDS API
// ------------------------------------------

export async function getPublicDepartmentCards(
  signal?: AbortSignal,
): Promise<PublicDepartment[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(
    `${baseUrl}/api/v1/departments`,
    {
      cache: "no-store",
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(
      `Departments request failed with status ${response.status}`,
    );
  }

  const payload: unknown = await response.json();
  const raw = getResponseData(payload);

  const parsed = z
    .array(publicDepartmentSchema)
    .safeParse(raw);

  if (!parsed.success) {
    throw new Error("Invalid department API response");
  }

  return parsed.data;
}

// ------------------------------------------
// EXISTING DOCTOR SEARCH TAXONOMY API
// ------------------------------------------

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

// ------------------------------------------
// FEATURED DOCTORS API
// ------------------------------------------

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
  const raw = getResponseData(payload);

  const parsed = z
    .array(featuredDoctorSchema)
    .safeParse(raw);

  return {
    doctors: parsed.success ? parsed.data : [],
    available: true,
  };
}

// ------------------------------------------
// DOCTOR SEARCH API
// ------------------------------------------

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

    return total === null
      ? null
      : { total };
  } catch {
    return null;
  }
}
