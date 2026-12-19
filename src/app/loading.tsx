import { LoadingState } from "@/components/feedback/loading-state";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <LoadingState title="Preparing CareSync" description="Loading your care dashboard…" />
    </div>
  );
}
