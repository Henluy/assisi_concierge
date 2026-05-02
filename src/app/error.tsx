"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-umbrian-stone p-6">
      <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-md">
        <p className="text-5xl mb-4" aria-hidden="true">
          😶‍🌫️
        </p>
        <h1 className="text-xl font-bold text-gray-800 mb-2">
          Something went wrong
        </h1>
        <p className="text-sm text-gray-600 mb-6">
          An unexpected error occurred. We&apos;ve been notified.
        </p>
        <button
          onClick={reset}
          className="bg-basilica-gold text-white px-6 py-3 rounded-xl font-bold"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
