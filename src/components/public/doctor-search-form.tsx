"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRightIcon,
  MapPinIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  StethoscopeIcon,
  UserRoundSearchIcon,
  WalletIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  buildDoctorSearchQuery,
  DOCTOR_SORT_OPTIONS,
  getPublicTaxonomy,
  type DoctorSearchFilters,
  type DoctorSort,
} from "@/lib/api/public-data";

const ALL = "all";
const DEFAULT_SORT: DoctorSort = "recommended";

type SearchFieldProps = {
  id: string;
  label: string;
  icon: ReactNode;
  children: ReactNode;
};

function SearchField({ id, label, icon, children }: SearchFieldProps) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
      >
        {icon}
        {label}
      </label>
      {children}
    </div>
  );
}

function parseFee(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export type DoctorFilterFormProps = {
  initialFilters?: DoctorSearchFilters;
  showFeeRange?: boolean;
  showSort?: boolean;
  idPrefix?: string;
  className?: string;
};

export function DoctorFilterForm({
  initialFilters = {},
  showFeeRange = false,
  showSort = false,
  idPrefix = "doctor-filter",
  className,
}: DoctorFilterFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialFilters.name ?? "");
  const [department, setDepartment] = useState(initialFilters.department ?? ALL);
  const [city, setCity] = useState(initialFilters.city ?? ALL);
  const [minFee, setMinFee] = useState(
    initialFilters.minFee === undefined ? "" : String(initialFilters.minFee),
  );
  const [maxFee, setMaxFee] = useState(
    initialFilters.maxFee === undefined ? "" : String(initialFilters.maxFee),
  );
  const [sort, setSort] = useState<DoctorSort>(initialFilters.sort ?? DEFAULT_SORT);
  const [departments, setDepartments] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    getPublicTaxonomy(controller.signal)
      .then((taxonomy) => {
        if (controller.signal.aborted) {
          return;
        }

        setDepartments(taxonomy.departments);
        setCities(taxonomy.cities);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingOptions(false);
        }
      });

    return () => controller.abort();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedMinFee = showFeeRange ? parseFee(minFee) : undefined;
    const parsedMaxFee = showFeeRange ? parseFee(maxFee) : undefined;

    if (
      parsedMinFee !== undefined &&
      parsedMaxFee !== undefined &&
      parsedMaxFee < parsedMinFee
    ) {
      toast.error("Maximum fee cannot be lower than minimum fee.");
      return;
    }

    const filters: DoctorSearchFilters = {
      name: name.trim() || undefined,
      department: department === ALL ? undefined : department,
      city: city === ALL ? undefined : city,
      minFee: parsedMinFee,
      maxFee: parsedMaxFee,
      sort: showSort ? sort : undefined,
      page: 1,
      limit: initialFilters.limit,
    };

    const query = buildDoctorSearchQuery(filters);
    router.push(query ? `/specialists?${query}` : "/specialists");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "grid gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-card sm:grid-cols-2 sm:p-5",
        showFeeRange ? "lg:grid-cols-7" : "lg:grid-cols-[1.2fr_1fr_1fr_auto]",
        className,
      )}
    >
      <SearchField
        id={`${idPrefix}-name`}
        label="Doctor or condition"
        icon={<UserRoundSearchIcon aria-hidden="true" className="size-3.5" />}
      >
        <Input
          id={`${idPrefix}-name`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name, specialty, or condition"
          autoComplete="name"
          className="h-11"
        />
      </SearchField>

      <SearchField
        id={`${idPrefix}-department`}
        label="Department"
        icon={<StethoscopeIcon aria-hidden="true" className="size-3.5" />}
      >
        {isLoadingOptions ? (
          <Skeleton className="h-11 w-full" />
        ) : (
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger id={`${idPrefix}-department`} className="h-11 w-full">
              <SelectValue placeholder="All departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All departments</SelectItem>
              {departments.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </SearchField>

      <SearchField
        id={`${idPrefix}-city`}
        label="City / location"
        icon={<MapPinIcon aria-hidden="true" className="size-3.5" />}
      >
        {isLoadingOptions ? (
          <Skeleton className="h-11 w-full" />
        ) : (
          <Select value={city} onValueChange={setCity}>
            <SelectTrigger id={`${idPrefix}-city`} className="h-11 w-full">
              <SelectValue placeholder="All cities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All cities</SelectItem>
              {cities.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </SearchField>

      {showFeeRange ? (
        <>
          <SearchField
            id={`${idPrefix}-min-fee`}
            label="Min fee (BDT)"
            icon={<WalletIcon aria-hidden="true" className="size-3.5" />}
          >
            <Input
              id={`${idPrefix}-min-fee`}
              type="number"
              min={0}
              inputMode="numeric"
              value={minFee}
              onChange={(event) => setMinFee(event.target.value)}
              placeholder="0"
              className="h-11"
            />
          </SearchField>

          <SearchField
            id={`${idPrefix}-max-fee`}
            label="Max fee (BDT)"
            icon={<WalletIcon aria-hidden="true" className="size-3.5" />}
          >
            <Input
              id={`${idPrefix}-max-fee`}
              type="number"
              min={0}
              inputMode="numeric"
              value={maxFee}
              onChange={(event) => setMaxFee(event.target.value)}
              placeholder="Any"
              className="h-11"
            />
          </SearchField>
        </>
      ) : null}

      {showSort ? (
        <SearchField
          id={`${idPrefix}-sort`}
          label="Sort by"
          icon={<SlidersHorizontalIcon aria-hidden="true" className="size-3.5" />}
        >
          <Select
            value={sort}
            onValueChange={(value) => setSort(value as DoctorSort)}
          >
            <SelectTrigger id={`${idPrefix}-sort`} className="h-11 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DOCTOR_SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SearchField>
      ) : null}

      <div className="flex items-end gap-2">
        <Button type="submit" size="lg" className="h-11 w-full">
          <SearchIcon aria-hidden="true" />
          {showSort ? "Apply filters" : "View specialists"}
          {!showSort ? <ArrowRightIcon aria-hidden="true" /> : null}
        </Button>

        {showSort ? (
          <Button asChild type="button" variant="ghost" className="h-11 shrink-0">
            <Link href="/specialists">Reset</Link>
          </Button>
        ) : null}
      </div>
    </form>
  );
}

export function DoctorSearchForm() {
  return <DoctorFilterForm idPrefix="home-doctor-search" />;
}

