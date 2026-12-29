import Link from "next/link";
import {
  Code2,
  Plus,
  Settings,
  UserPlus,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { QuickActionIconName, QuickActionItem } from "../types/dashboard";

const ACTION_ICON_MAP: Record<QuickActionIconName, LucideIcon> = {
  plus: Plus,
  "user-plus": UserPlus,
  code: Code2,
  settings: Settings,
};

interface QuickActionsProps {
  actions: readonly QuickActionItem[];
}

export function QuickActions({ actions }: QuickActionsProps) {
  return (
    <section
      aria-labelledby="quick-actions-heading"
      className="flex h-full flex-col rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6"
    >
      <div className="mb-4 flex items-center gap-2">
        <Zap
          className="h-4 w-4 shrink-0 text-primary"
          strokeWidth={2}
          aria-hidden="true"
        />
        <h2
          id="quick-actions-heading"
          className="text-base font-bold text-foreground"
        >
          إجراءات سريعة
        </h2>
      </div>

      <div className="flex flex-col gap-2.5">
        {actions.map((action) => {
          const Icon = ACTION_ICON_MAP[action.icon];

          if (action.isAvailable && action.href) {
            return (
              <Link
                key={action.id}
                href={action.href}
                className="flex items-center gap-3 rounded-xl border border-border bg-dashboard-bg/40 px-3.5 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-primary"
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.9} />
                </span>
                <span className="truncate">{action.label}</span>
              </Link>
            );
          }

          return (
            <button
              key={action.id}
              type="button"
              disabled
              aria-disabled="true"
              title="قريباً — هذه الصفحة قيد التطوير"
              className="flex w-full cursor-not-allowed items-center justify-between gap-3 rounded-xl border border-border bg-dashboard-bg/40 px-3.5 py-3 text-right text-sm font-medium text-foreground/75"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-slate-500"
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.85} />
                </span>
                <span className="truncate">{action.label}</span>
              </span>
              <span className="shrink-0 rounded-md bg-surface px-2 py-0.5 text-[11px] font-medium text-muted-foreground border border-border">
                قريباً
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
