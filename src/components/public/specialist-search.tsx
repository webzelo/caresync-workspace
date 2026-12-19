"use client";

import { useState, type FormEvent } from "react";
import { SearchIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SpecialistSearch() {
  const [specialty, setSpecialty] = useState("");
  const [city, setCity] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    toast.info("Specialist search opens when the catalog stage is enabled.", {
      description: `${specialty.trim() || "All specialties"} · ${city.trim() || "All locations"}`,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-card sm:grid-cols-[1fr_1fr_auto]"
    >
      <div className="space-y-1.5">
        <label htmlFor="specialty" className="text-xs font-medium text-muted-foreground">
          Specialty
        </label>
        <Input
          id="specialty"
          value={specialty}
          onChange={(event) => setSpecialty(event.target.value)}
          placeholder="e.g. Cardiology"
          autoComplete="off"
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="city" className="text-xs font-medium text-muted-foreground">
          City
        </label>
        <Input
          id="city"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="e.g. Dhaka"
          autoComplete="address-level2"
        />
      </div>
      <div className="flex items-end">
        <Button type="submit" className="w-full sm:w-auto">
          <SearchIcon aria-hidden="true" />
          Search
        </Button>
      </div>
    </form>
  );
}
