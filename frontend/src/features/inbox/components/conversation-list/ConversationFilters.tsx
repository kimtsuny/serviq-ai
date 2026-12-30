"use client";

import type { ConversationFilter, FilterTabDefinition } from "../../types/inbox";

interface ConversationFiltersProps {
  tabs: readonly FilterTabDefinition[];
  activeFilter: ConversationFilter;
  filterCounts: Record<ConversationFilter, number>;
  onFilterChange: (filter: ConversationFilter) => void;
}

export function ConversationFilters({
  tabs,
  activeFilter,
  filterCounts,
  onFilterChange,
}: ConversationFiltersProps) {
  return (
    <div
      role="tablist"
      aria-label="تصفية المحادثات"
      className="flex flex-wrap gap-1.5"
    >
      {tabs.map((tab) => {
        const isActive = tab.value === activeFilter;
        const count = filterCounts[tab.value];

        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onFilterChange(tab.value)}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isActive
                ? "bg-primary text-white shadow-xs"
                : "bg-dashboard-bg text-muted-foreground hover:bg-border/60 hover:text-foreground"
            }`}
          >
            <span>{tab.label}</span>
            {count > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-surface text-muted-foreground"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
