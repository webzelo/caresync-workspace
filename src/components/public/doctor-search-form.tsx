"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  MapPinIcon,
  SearchIcon,
  StethoscopeIcon,
  UserRoundSearchIcon,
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
import { getPublicTaxonomy, searchDoctors } from "@/lib/api/public-data";

const ALL = "all";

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

export function DoctorSearchForm() {
  const [name, setName] = useState("");
  const [department, setDepartment] = useState(ALL);
  const [city, setCity] = useState(ALL);
  const [departments, setDepartments] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    const filters = {
      name: name.trim() || undefined,
      department: department === ALL ? undefined : department,
      city: city === ALL ? undefined : city,
    };

    const summary = [
      filters.name ? `Name: ${filters.name}` : null,
      filters.department ? `Department: ${filters.department}` : null,
      filters.city ? `City: ${filters.city}` : null,
    ]
      .filter(Boolean)
      .join(" · ") || "All specialists";

    try {
      const result = await searchDoctors(filters);

      if (result && typeof result.total === "number") {
        toast.success(
          `${result.total} specialist${result.total === 1 ? "" : "s"} matched your search.`,
          { description: summary },
        );
        return;
      }

      toast.info("Doctor search is ready. Specialist profiles will appear here when published.", {
        description: summary,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-card sm:grid-cols-2 sm:p-5 lg:grid-cols-[1.2fr_1fr_1fr_auto] lg:items-end"
    >
      <SearchField
        id="doctor-name"
        label="Doctor name"
        icon={<UserRoundSearchIcon aria-hidden="true" className="size-3.5" />}
      >
        <Input
          id="doctor-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Dr. Rahman"
          autoComplete="name"
          className="h-11"
        />
      </SearchField>

      <SearchField
        id="department"
        label="Department"
        icon={<StethoscopeIcon aria-hidden="true" className="size-3.5" />}
      >
        {isLoadingOptions ? (
          <Skeleton className="h-11 w-full" />
        ) : (
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger id="department" className="h-11 w-full">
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
        id="city"
        label="City / location"
        icon={<MapPinIcon aria-hidden="true" className="size-3.5" />}
      >
        {isLoadingOptions ? (
          <Skeleton className="h-11 w-full" />
        ) : (
          <Select value={city} onValueChange={setCity}>
            <SelectTrigger id="city" className="h-11 w-full">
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

      <Button type="submit" size="lg" className="h-11 w-full lg:w-auto" disabled={isSubmitting}>
        <SearchIcon aria-hidden="true" />
        {isSubmitting ? "Searching..." : "Search"}
      </Button>
    </form>
  );
}
