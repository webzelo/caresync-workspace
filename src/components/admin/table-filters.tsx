"use client";

import type { FormEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type TableFiltersProps = {
  search: string;
  onSearchChange: (value: string) => void;
  onApply: () => void;
  onReset: () => void;
  children?: ReactNode;
  searchPlaceholder?: string;
};

export function TableFilters({
  search,
  onSearchChange,
  onApply,
  onReset,
  children,
  searchPlaceholder = "Search records...",
}: TableFiltersProps) {
  function submit(event: FormEvent) {
    event.preventDefault();
    onApply();
  }

  return (
    <form
      className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-4"
      onSubmit={submit}
    >
      <label className="min-w-52 flex-1 space-y-1.5 text-sm">
        <span className="font-medium">Search</span>
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
        />
      </label>
      {children}
      <div className="flex gap-2">
        <Button type="submit" size="sm">Apply</Button>
        <Button type="button" size="sm" variant="outline" onClick={onReset}>Reset</Button>
      </div>
    </form>
  );
}
