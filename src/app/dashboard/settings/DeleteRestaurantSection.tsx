"use client";

import { useState } from "react";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";

interface DeleteRestaurantSectionProps {
  restaurantName: string;
  restaurantSlug: string;
  requiresPassword: boolean;
}

export function DeleteRestaurantSection({
  restaurantName,
  restaurantSlug,
  requiresPassword,
}: DeleteRestaurantSectionProps) {
  const [open, setOpen] = useState(false);
  const [confirmSlug, setConfirmSlug] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (confirmSlug.trim() !== restaurantSlug) {
      setErrorMsg(`Please type "${restaurantSlug}" exactly to confirm.`);
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/restaurant/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          confirm_slug: confirmSlug.trim(),
          password,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Could not delete restaurant profile.");
        return;
      }

      window.location.href = "/?deleted=true";
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-red-200 bg-red-50/50 p-6 dark:border-red-900/60 dark:bg-red-950/20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-red-800 dark:text-red-300">
            <AlertTriangle className="h-4 w-4" />
            Danger Zone — Delete Restaurant Profile
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-red-900/80 dark:text-red-200/80">
            Permanently delete <strong>{restaurantName}</strong>, all categories, dishes,
            translations, table QR links, and uploaded images. This action cannot be undone.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setErrorMsg("");
            setOpen(true);
          }}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-red-300 bg-white px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-600 hover:text-white dark:border-red-800 dark:bg-red-950 dark:text-red-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete Restaurant Profile
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => !busy && setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="text-base font-extrabold">Confirm Permanent Deletion</h3>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => setOpen(false)}
                aria-label="Close confirmation dialog"
                className="rounded-lg p-1 hover:bg-[var(--muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[var(--muted-foreground)]">
              This will permanently remove <strong>{restaurantName}</strong>, all menu categories,
              dishes, translations, analytics, table QR codes, and uploaded images. Printed QR
              posters for <code>/menu/{restaurantSlug}</code> will stop working immediately.
            </p>

            <form onSubmit={handleDelete} className="mt-4 space-y-3">
              {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Type <code className="rounded bg-[var(--muted)] px-1">{restaurantSlug}</code> to confirm
                </label>
                <input
                  type="text"
                  value={confirmSlug}
                  onChange={(e) => setConfirmSlug(e.target.value)}
                  placeholder={restaurantSlug}
                  required
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-red-600"
                />
              </div>

              {requiresPassword && (
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Confirm your password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter account password"
                    required
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-red-600"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy || confirmSlug.trim() !== restaurantSlug}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Permanently Delete &amp; Sign Out
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
