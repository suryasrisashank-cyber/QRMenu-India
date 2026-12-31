import Link from "next/link";

interface LogoProps {
  href?: string;
  compact?: boolean;
}

export function Logo({ href = "/", compact = false }: LogoProps) {
  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="36"
        height="36"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" fill="#065F46" />
        <rect x="12" y="12" width="16" height="16" rx="3" stroke="#FFFFFF" strokeWidth="3.5" />
        <rect x="17.5" y="17.5" width="5" height="5" rx="1" fill="#34D399" />
        <rect x="36" y="12" width="16" height="16" rx="3" stroke="#FFFFFF" strokeWidth="3.5" />
        <rect x="41.5" y="17.5" width="5" height="5" rx="1" fill="#34D399" />
        <rect x="12" y="36" width="16" height="16" rx="3" stroke="#FFFFFF" strokeWidth="3.5" />
        <rect x="17.5" y="41.5" width="5" height="5" rx="1" fill="#34D399" />
        <rect x="36" y="36" width="6.5" height="6.5" rx="1.5" fill="#FFFFFF" />
        <rect x="45.5" y="36" width="6.5" height="6.5" rx="1.5" fill="#34D399" />
        <rect x="36" y="45.5" width="6.5" height="6.5" rx="1.5" fill="#34D399" />
        <rect x="45.5" y="45.5" width="6.5" height="6.5" rx="1.5" fill="#FFFFFF" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-tight text-emerald-950 dark:text-white">
            QRMenu <span className="font-semibold text-emerald-600 dark:text-emerald-400">India</span>
          </span>
          <span className="mt-0.5 text-[10px] font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
            One Scan Away
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="inline-flex items-center focus-visible:rounded-lg">
      {content}
    </Link>
  );
}
