
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ActivityIcon,
  ArrowUpRightIcon,
  BabyIcon,
  BrainIcon,
  HeartPulseIcon,
  SparklesIcon,
  StethoscopeIcon,
} from "lucide-react";

import type { PublicDepartment } from "@/lib/api/public-data";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type DepartmentCardProps = {
  department: PublicDepartment;
};

// Static icon elements are defined outside the component.
const departmentIcons: Record<string, ReactNode> = {
  cardiology: <HeartPulseIcon className="size-6" aria-hidden="true" />,
  "heart-pulse": <HeartPulseIcon className="size-6" aria-hidden="true" />,
  neurology: <BrainIcon className="size-6" aria-hidden="true" />,
  brain: <BrainIcon className="size-6" aria-hidden="true" />,
  pediatrics: <BabyIcon className="size-6" aria-hidden="true" />,
  dermatology: <SparklesIcon className="size-6" aria-hidden="true" />,
  orthopedics: <ActivityIcon className="size-6" aria-hidden="true" />,
  "general-medicine": <StethoscopeIcon className="size-6" aria-hidden="true" />,
  general: <StethoscopeIcon className="size-6" aria-hidden="true" />,
};

function getDepartmentIcon(department: PublicDepartment): ReactNode {
  const iconKey = (department.icon || department.slug)
    .toLowerCase()
    .trim()
    .replaceAll("_", "-")
    .replaceAll(" ", "-");

  return departmentIcons[iconKey] ?? (
    <StethoscopeIcon className="size-6" aria-hidden="true" />
  );
}

export function DepartmentCard({ department }: DepartmentCardProps) {
  return (
    <Card className="group flex h-full flex-col border-border/70 bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-float">
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between">
          <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
            {getDepartmentIcon(department)}
          </span>

          <span className="rounded-full border border-border/70 bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {department.specialistCount}{" "}
            {department.specialistCount === 1
              ? "specialist"
              : "specialists"}
          </span>
        </div>

        <CardTitle className="text-lg font-semibold tracking-tight">
          {department.name}
        </CardTitle>

        <CardDescription className="min-h-12 text-sm leading-6">
          {department.description ||
            `Explore available specialist care in ${department.name}.`}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1">
        <div className="h-px bg-border/70" />
      </CardContent>

      <CardFooter className="mt-auto border-0 bg-transparent pt-0">
        <Button
          asChild
          variant="ghost"
          className="w-full justify-between px-0 text-primary hover:bg-primary/5"
        >
          <Link
            href={`/specialists?department=${encodeURIComponent(department.slug || department.name)}`}
            aria-label={`View ${department.name} specialists`}
          >
            View specialists
            <ArrowUpRightIcon
              className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
