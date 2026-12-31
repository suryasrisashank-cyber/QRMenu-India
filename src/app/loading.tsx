export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-4 py-10 sm:px-6">
      <div className="h-8 w-56 rounded-xl bg-[var(--muted)]" />
      <div className="mt-3 h-4 w-80 max-w-full rounded-lg bg-[var(--muted)]" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-36 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <div className="h-4 w-28 rounded bg-[var(--muted)]" />
            <div className="mt-3 h-3 w-full rounded bg-[var(--muted)]" />
            <div className="mt-2 h-3 w-2/3 rounded bg-[var(--muted)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
