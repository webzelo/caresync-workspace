import Link from "next/link";
import { CompassIcon } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <EmptyState
        title="We could not find that page"
        description="The link may have moved. Return to CareSync home to continue finding specialist care."
        icon={<CompassIcon className="size-6" aria-hidden="true" />}
        action={
          <Button asChild>
            <Link href="/">Back to home</Link>
          </Button>
        }
      />
    </div>
  );
}
