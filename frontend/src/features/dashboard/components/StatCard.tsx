import {
  ArrowDown,
  ArrowUp,
  Bot,
  Clock,
  MessagesSquare,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import type {
  DashboardStatItem,
  StatIconName,
  StatTone,
} from "../types/dashboard";

const STAT_ICON_MAP: Record<StatIconName, LucideIcon> = {
  messages: MessagesSquare,
  bot: Bot,
  clock: Clock,
  ticket: Ticket,
};

const TONE_CLASSES: Record<StatTone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-[#B9770E]",
};

interface StatCardProps {
  stat: DashboardStatItem;
}

export function StatCard({ stat }: StatCardProps) {
  const Icon = STAT_ICON_MAP[stat.icon];
  const TrendIcon = stat.trend === "down" ? ArrowDown : ArrowUp;
  const trendColor =
    stat.trendSentiment === "negative"
      ? "text-danger"
      : stat.trendSentiment === "positive"
        ? "text-success"
        : "text-muted-foreground";

  return (
    <article className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-xs">
      <div className="min-w-0 space-y-2">
        <h2 className="truncate text-sm font-medium text-muted-foreground">
          {stat.title}
        </h2>
        <p className="text-3xl font-bold leading-none tracking-tight text-foreground tabular-nums">
          {stat.value.toLocaleString("en-US")}
        </p>
        <p
          className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${trendColor}`}
        >
          <TrendIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
          <span dir="ltr">{stat.change}</span>
        </p>
      </div>

      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${TONE_CLASSES[stat.tone]}`}
        aria-hidden="true"
      >
        <Icon className="h-6 w-6" strokeWidth={1.85} />
      </div>
    </article>
  );
}
