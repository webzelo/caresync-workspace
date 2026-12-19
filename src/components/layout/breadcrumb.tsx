import { Fragment } from "react";
import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export type BreadcrumbCrumb = {
  label: string;
  href?: string;
};

export type BreadcrumbNavigationProps = {
  items: BreadcrumbCrumb[];
  homeLabel?: string;
  className?: string;
};

export function BreadcrumbNavigation({
  items,
  homeLabel = "Home",
  className,
}: BreadcrumbNavigationProps) {
  const trail: BreadcrumbCrumb[] = [{ label: homeLabel, href: "/" }, ...items];

  return (
    <Breadcrumb aria-label="Breadcrumb" className={className}>
      <BreadcrumbList>
        {trail.map((item, index) => {
          const isLast = index === trail.length - 1;

          return (
            <Fragment key={`${item.label}-${index}`}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={item.href ?? "/"}>{item.label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
