"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { sanitizeNextPath } from "@/lib/auth/constants";
import { signInWithCode } from "@/components/auth/api";

type UnlockPageClientProps = {
  nextPath: string;
};

export function UnlockPageClient({ nextPath }: UnlockPageClientProps) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (code.length !== 6) {
      setError("Passcode must be exactly 6 digits.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await signInWithCode(code);
      router.replace(sanitizeNextPath(nextPath));
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Failed to sign in.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900">
      <div className="mx-auto grid min-h-[70vh] w-full max-w-md place-items-center">
        <section className="w-full rounded-lg border border-black/10 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium uppercase tracking-[0.12em] text-zinc-500">
            PM Workload Manager
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Sign In</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Enter the shared 6-digit passcode to sign in.
          </p>

          <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-zinc-800">Passcode</span>
              <input
                className="rounded-md border border-zinc-300 px-3 py-2 text-lg tracking-[0.3em] outline-none focus:border-zinc-500"
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(event) => {
                  setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                  setError(null);
                }}
                placeholder="123456"
                required
              />
            </label>

            {error ? (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
