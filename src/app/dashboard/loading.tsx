export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-xl bg-[var(--muted)]" />
          <div className="h-4 w-32 rounded-lg bg-[var(--muted)]" />
        </div>
        <div className="h-9 w-28 rounded-xl bg-[var(--muted)]" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <div className="h-3 w-20 rounded bg-[var(--muted)]" />
            <div className="mt-3 h-7 w-16 rounded bg-[var(--muted)]" />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-2xl border border-[var(--border)] bg-[var(--card)]" />
    </div>
  );
}
