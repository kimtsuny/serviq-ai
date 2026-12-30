"use client";

import {
  CheckCircle2,
  Clock,
  MessagesSquare,
  UserRound,
} from "lucide-react";
import type { ConversationFilter } from "../../types/inbox";
import { InboxStatCard } from "./InboxStatCard";

interface InboxStatisticsProps {
  filterCounts: Record<ConversationFilter, number>;
  activeFilter: ConversationFilter;
  onSelectFilter: (filter: ConversationFilter) => void;
}

export function InboxStatistics({
  filterCounts,
  activeFilter,
  onSelectFilter,
}: InboxStatisticsProps) {
  return (
    <section
      aria-label="إحصائيات المحادثات"
      className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:flex xl:shrink-0 xl:items-center xl:gap-2.5"
    >
      <InboxStatCard
        label="إجمالي المحادثات"
        value={filterCounts.all}
        icon={MessagesSquare}
        tone="primary"
        isActive={activeFilter === "all"}
        onClick={() => onSelectFilter("all")}
      />
      <InboxStatCard
        label="محادثاتي"
        value={filterCounts.mine}
        icon={UserRound}
        tone="sky"
        isActive={activeFilter === "mine"}
        onClick={() => onSelectFilter("mine")}
      />
      <InboxStatCard
        label="بانتظار موظف"
        value={filterCounts.waiting_for_human}
        icon={Clock}
        tone="warning"
        isActive={activeFilter === "waiting_for_human"}
        onClick={() => onSelectFilter("waiting_for_human")}
      />
      <InboxStatCard
        label="مغلقة"
        value={filterCounts.resolved}
        icon={CheckCircle2}
        tone="success"
        isActive={activeFilter === "resolved"}
        onClick={() => onSelectFilter("resolved")}
      />
    </section>
  );
}
