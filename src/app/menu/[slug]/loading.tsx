export default function MenuLoading() {
  return (
    <div className="min-h-screen animate-pulse bg-[var(--background)] pb-14">
      <div className="h-44 bg-emerald-950/90 px-4 pt-6 pb-7">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 rounded-2xl bg-white/15" />
            <div className="space-y-2">
              <div className="h-5 w-44 rounded bg-white/20" />
              <div className="h-3.5 w-28 rounded bg-white/15" />
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-2xl px-4 pt-4">
        <div className="h-11 w-full rounded-2xl bg-[var(--muted)]" />
        <div className="mt-3 flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 w-16 rounded-full bg-[var(--muted)]" />
          ))}
        </div>
        <div className="mt-6 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4"
            >
              <div className="flex-1 space-y-2">
                <div className="h-4 w-4 rounded bg-[var(--muted)]" />
                <div className="h-4 w-2/3 rounded bg-[var(--muted)]" />
                <div className="h-3 w-full rounded bg-[var(--muted)]" />
                <div className="h-4 w-14 rounded bg-[var(--muted)]" />
              </div>
              <div className="h-24 w-24 shrink-0 rounded-2xl bg-[var(--muted)]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
