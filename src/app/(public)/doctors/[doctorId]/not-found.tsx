import Link from "next/link";
import { StethoscopeIcon } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";

export default function DoctorNotFound() {
  return (
    <PageContainer className="py-[var(--section-space)]">
      <EmptyState
        icon={<StethoscopeIcon className="size-6" aria-hidden="true" />}
        title="Specialist not found"
        description="This profile is unavailable or no longer published. Browse the verified specialist directory to find another doctor."
        action={
          <Button asChild>
            <Link href="/specialists">Browse specialists</Link>
          </Button>
        }
      />
    </PageContainer>
  );
}
