import type { DashboardStatItem } from "../types/dashboard";
import { StatCard } from "./StatCard";

interface StatsGridProps {
  stats: readonly DashboardStatItem[];
}

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <section
      aria-label="إحصائيات الأداء الرئيسية"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <StatCard key={stat.id} stat={stat} />
      ))}
    </section>
  );
}
