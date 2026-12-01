"use client";

import { ErrorState } from "@/components/shared/ErrorState";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <ErrorState onRetry={reset} />
    </div>
  );
}
