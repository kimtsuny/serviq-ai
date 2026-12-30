import type { LucideIcon } from "lucide-react";

export type InboxStatTone = "primary" | "sky" | "warning" | "success";

interface InboxStatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  tone: InboxStatTone;
  isActive?: boolean;
  onClick?: () => void;
}

const TONE_CLASSES: Record<InboxStatTone, string> = {
  primary: "bg-primary/10 text-primary",
  sky: "bg-sky-500/12 text-sky-700",
  warning: "bg-warning/15 text-[#B9770E]",
  success: "bg-success/10 text-success",
};

export function InboxStatCard({
  label,
  value,
  icon: Icon,
  tone,
  isActive = false,
  onClick,
}: InboxStatCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={`flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        isActive
          ? "border-primary/30 bg-primary/[0.06]"
          : "border-border/80 bg-dashboard-bg/45 hover:border-border hover:bg-dashboard-bg"
      }`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${TONE_CLASSES[tone]}`}
        aria-hidden="true"
      >
        <Icon className="h-4 w-4" strokeWidth={1.9} />
      </span>
      <div className="min-w-0">
        <p className="text-base font-bold leading-none text-foreground tabular-nums">
          {value.toLocaleString("en-US")}
        </p>
        <p className="mt-1 truncate text-[11px] font-medium text-muted-foreground">
          {label}
        </p>
      </div>
    </button>
  );
}
