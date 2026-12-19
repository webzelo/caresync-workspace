"use client";

import { ErrorState } from "@/components/feedback/error-state";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <ErrorState
        title="We could not load this page"
        description="CareSync hit an unexpected issue. Your information is safe — please try again."
        onRetry={reset}
      />
    </div>
  );
}
