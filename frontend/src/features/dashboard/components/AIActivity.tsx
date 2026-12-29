"use client";

import { useSyncExternalStore } from "react";
import { Sparkles } from "lucide-react";
import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { AIPerformanceData } from "../types/dashboard";

const emptySubscribe = () => () => {};

interface AIActivityProps {
  data: AIPerformanceData;
}

interface DonutTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ name?: string; value?: number }>;
}

function AIPerformanceTooltip({ active, payload }: DonutTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const entry = payload[0];

  return (
    <div
      dir="rtl"
      className="rounded-xl border border-border bg-surface px-3 py-2 text-xs shadow-lg"
    >
      <p className="font-semibold text-foreground">{entry?.name}</p>
      <p className="mt-0.5 text-muted-foreground tabular-nums">
        {(entry?.value ?? 0).toLocaleString("en-US")} محادثة
      </p>
    </div>
  );
}

export function AIActivity({ data }: AIActivityProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const chartData = data.segments.map((segment) => ({
    name: segment.label,
    value: segment.value,
    fill: segment.color,
  }));

  return (
    <section
      aria-labelledby="ai-performance-heading"
      className="flex h-full min-w-0 flex-col rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6"
    >
      <div className="mb-5 flex items-center gap-2">
        <Sparkles
          className="h-4 w-4 shrink-0 text-primary"
          strokeWidth={2}
          aria-hidden="true"
        />
        <h2
          id="ai-performance-heading"
          className="text-base font-bold text-foreground"
        >
          أداء الذكاء الاصطناعي
        </h2>
      </div>

      <div className="flex flex-1 flex-col items-center justify-between gap-6 sm:flex-row lg:flex-col xl:flex-row">
        <ul className="w-full space-y-3.5 sm:flex-1">
          {data.segments.map((segment) => (
            <li
              key={segment.id}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2.5 text-foreground">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: segment.color }}
                  aria-hidden="true"
                />
                <span className="truncate">{segment.label}</span>
              </span>
              <span className="shrink-0 font-bold text-foreground tabular-nums">
                {segment.value.toLocaleString("en-US")}
              </span>
            </li>
          ))}
        </ul>

        <div
          dir="ltr"
          role="img"
          aria-label={`نسبة الحل التلقائي بالذكاء الاصطناعي ${data.resolvedRate}%`}
          className="relative h-[156px] w-[156px] shrink-0"
        >
          {isMounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="68%"
                  outerRadius="92%"
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                  isAnimationActive={false}
                />
                <Tooltip content={<AIPerformanceTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded-full border-[14px] border-dashboard-bg" />
          )}

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {data.resolvedRate}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
