import type { DietaryType } from "@/lib/types";

interface DietaryBadgeProps {
  type: DietaryType;
  showLabel?: boolean;
  label?: string;
}

const STYLES: Record<
  DietaryType,
  { border: string; text: string; defaultLabel: string; color: string }
> = {
  veg: {
    border: "border-emerald-700",
    text: "text-emerald-800 dark:text-emerald-400",
    defaultLabel: "Veg",
    color: "#047857",
  },
  non_veg: {
    border: "border-red-800",
    text: "text-red-800 dark:text-red-400",
    defaultLabel: "Non-Veg",
    color: "#991b1b",
  },
  egg: {
    border: "border-amber-700",
    text: "text-amber-800 dark:text-amber-400",
    defaultLabel: "Egg",
    color: "#b45309",
  },
};

/**
 * Accessible FSSAI-style dietary indicators distinguishable by BOTH shape and color:
 * - Veg: Filled circle inside square
 * - Non-Veg: Filled triangle inside square
 * - Egg: Filled oval/egg shape inside square
 */
export function DietaryBadge({ type, showLabel = false, label }: DietaryBadgeProps) {
  const s = STYLES[type];
  const accessibleLabel = label || s.defaultLabel;

  return (
    <span
      className="inline-flex items-center gap-1.5"
      aria-label={accessibleLabel}
      title={accessibleLabel}
    >
      <span
        className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-white dark:bg-transparent ${s.border}`}
      >
        {type === "veg" && (
          <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
            <circle cx="4" cy="4" r="3.6" fill={s.color} />
          </svg>
        )}
        {type === "non_veg" && (
          <svg width="9" height="8" viewBox="0 0 9 8" aria-hidden="true">
            <polygon points="4.5,0.5 8.5,7.5 0.5,7.5" fill={s.color} />
          </svg>
        )}
        {type === "egg" && (
          <svg width="8" height="9" viewBox="0 0 8 9" aria-hidden="true">
            <ellipse cx="4" cy="4.7" rx="2.7" ry="3.4" fill={s.color} />
          </svg>
        )}
      </span>
      {showLabel && <span className={`text-xs font-semibold ${s.text}`}>{accessibleLabel}</span>}
    </span>
  );
}
