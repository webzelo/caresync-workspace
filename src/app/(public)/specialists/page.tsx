import { SpecialistListingSection } from "@/components/public/specialist-listing-section";
import {
  parseDoctorSearchFilters,
  searchSpecialists,
  type SpecialistSearchResult,
} from "@/lib/api/public-data";

type SpecialistsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SpecialistsPage({
  searchParams,
}: SpecialistsPageProps) {
  const filters = parseDoctorSearchFilters(await searchParams);
  let result: SpecialistSearchResult | null = null;
  let requestFailed = false;

  try {
    result = await searchSpecialists(filters);
  } catch {
    requestFailed = true;
  }

  return (
    <SpecialistListingSection
      filters={filters}
      result={result}
      requestFailed={requestFailed}
    />
  );
}
