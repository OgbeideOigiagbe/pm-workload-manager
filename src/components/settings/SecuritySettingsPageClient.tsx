"use client";

import { useState } from "react";

import { ViewNav } from "@/components/navigation/ViewNav";
import { changePasscode } from "@/components/auth/api";

export function SecuritySettingsPageClient() {
  const [currentCode, setCurrentCode] = useState("");
  const [newCode, setNewCode] = useState("");
  const [confirmNewCode, setConfirmNewCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      currentCode.length !== 6 ||
      newCode.length !== 6 ||
      confirmNewCode.length !== 6
    ) {
      setError("All passcode fields must be exactly 6 digits.");
      setSuccessMessage(null);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await changePasscode({
        current_code: currentCode,
        new_code: newCode,
        confirm_new_code: confirmNewCode,
      });

      setCurrentCode("");
      setNewCode("");
      setConfirmNewCode("");
      setSuccessMessage("Passcode updated.");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to update the passcode.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900">
      <div className="mx-auto grid w-full max-w-4xl gap-6">
        <header className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.12em] text-zinc-500">
                PM Workload Manager
              </p>
              <h1 className="mt-1 text-3xl font-semibold">Security Settings</h1>
              <p className="mt-2 text-sm text-zinc-600">
                Manage the shared 6-digit passcode used to sign in to the app.
              </p>
            </div>

            <ViewNav />
          </div>
        </header>

        <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-zinc-900">Change Passcode</h2>
            <p className="text-sm text-zinc-600">
              Enter the current passcode, then set a new 6-digit code.
            </p>
          </div>

          <form className="grid gap-4" onSubmit={handleSubmit}>
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-zinc-800">Current Passcode</span>
              <input
                className="rounded-md border border-zinc-300 px-3 py-2 tracking-[0.3em] outline-none focus:border-zinc-500"
                type="password"
                inputMode="numeric"
                autoComplete="current-password"
                maxLength={6}
                value={currentCode}
                onChange={(event) => {
                  setCurrentCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                  setError(null);
                  setSuccessMessage(null);
                }}
                required
              />
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-1 text-sm">
                <span className="font-medium text-zinc-800">New Passcode</span>
                <input
                  className="rounded-md border border-zinc-300 px-3 py-2 tracking-[0.3em] outline-none focus:border-zinc-500"
                  type="password"
                  inputMode="numeric"
                  autoComplete="new-password"
                  maxLength={6}
                  value={newCode}
                  onChange={(event) => {
                    setNewCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                    setError(null);
                    setSuccessMessage(null);
                  }}
                  required
                />
              </label>

              <label className="grid gap-1 text-sm">
                <span className="font-medium text-zinc-800">Confirm New Passcode</span>
                <input
                  className="rounded-md border border-zinc-300 px-3 py-2 tracking-[0.3em] outline-none focus:border-zinc-500"
                  type="password"
                  inputMode="numeric"
                  autoComplete="new-password"
                  maxLength={6}
                  value={confirmNewCode}
                  onChange={(event) => {
                    setConfirmNewCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                    setError(null);
                    setSuccessMessage(null);
                  }}
                  required
                />
              </label>
            </div>

            {error ? (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            {successMessage ? (
              <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {successMessage}
              </div>
            ) : null}

            <button
              className="w-fit rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Updating..." : "Update Passcode"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
