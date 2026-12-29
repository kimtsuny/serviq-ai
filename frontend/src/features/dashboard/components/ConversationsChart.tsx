"use client";

import { useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ConversationActivityPoint } from "../types/dashboard";

const emptySubscribe = () => () => {};

interface ConversationsChartProps {
  data: readonly ConversationActivityPoint[];
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: number }>;
  label?: string;
}

function ConversationsTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const count = payload[0]?.value ?? 0;

  return (
    <div
      dir="rtl"
      className="rounded-xl border border-border bg-surface px-3 py-2 text-xs shadow-lg"
    >
      <p className="font-semibold text-foreground">{label}</p>
      <p className="mt-0.5 text-muted-foreground tabular-nums">
        {count.toLocaleString("en-US")} محادثة
      </p>
    </div>
  );
}

export function ConversationsChart({ data }: ConversationsChartProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <section
      aria-labelledby="conversations-chart-heading"
      className="flex h-full min-w-0 flex-col rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6"
    >
      <div className="mb-5 space-y-1">
        <h2
          id="conversations-chart-heading"
          className="text-base font-bold text-foreground"
        >
          نشاط المحادثات
        </h2>
        <p className="text-xs text-muted-foreground">
          عدد المحادثات خلال الأيام الأخيرة
        </p>
      </div>

      <div
        dir="ltr"
        role="img"
        aria-label="رسم بياني يوضح نشاط المحادثات اليومية خلال آخر 7 أيام"
        className="h-[240px] w-full min-w-0 sm:h-[260px]"
      >
        {isMounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={[...data]}
              margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
            >
              <defs>
                <linearGradient
                  id="conversationsFillGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#6845ED" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#6845ED" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid vertical={false} stroke="#E8EAF1" />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9299AA", fontSize: 12 }}
                dy={8}
              />

              <YAxis
                domain={[0, 40]}
                ticks={[0, 10, 20, 30, 40]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9299AA", fontSize: 12 }}
                dx={-4}
              />

              <Tooltip
                content={<ConversationsTooltip />}
                cursor={{ stroke: "#6845ED", strokeWidth: 1, strokeDasharray: "4 4" }}
              />

              <Area
                type="monotone"
                dataKey="conversations"
                stroke="#6845ED"
                strokeWidth={2.5}
                fill="url(#conversationsFillGradient)"
                dot={{
                  r: 4,
                  fill: "#FFFFFF",
                  stroke: "#6845ED",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6,
                  fill: "#6845ED",
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-xl bg-dashboard-bg/50" />
        )}
      </div>
    </section>
  );
}
