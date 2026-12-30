"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";
import type { ChannelFilter } from "../../types/inbox";

interface ConversationSearchProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  channelFilter: ChannelFilter;
  onChannelFilterChange: (channel: ChannelFilter) => void;
}

const CHANNEL_OPTIONS: readonly { value: ChannelFilter; label: string }[] = [
  { value: "all", label: "جميع القنوات" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "widget", label: "ويدجت الموقع" },
];

export function ConversationSearch({
  searchQuery,
  onSearchChange,
  channelFilter,
  onChannelFilterChange,
}: ConversationSearchProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFilterOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFilterOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFilterOpen]);

  const hasChannelFilter = channelFilter !== "all";

  return (
    <div className="flex items-center gap-2">
      <div className="group flex h-9 min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-dashboard-bg/70 px-3 transition-colors focus-within:border-primary focus-within:bg-surface focus-within:ring-2 focus-within:ring-primary/15">
        <Search
          className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-focus-within:text-primary"
          strokeWidth={1.85}
          aria-hidden="true"
        />
        <input
          type="text"
          role="searchbox"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="البحث في المحادثات..."
          aria-label="البحث في المحادثات"
          className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="مسح البحث"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-border/60 hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div ref={popoverRef} className="relative shrink-0">
        <button
          type="button"
          onClick={() => setIsFilterOpen((prev) => !prev)}
          aria-label="تصفية حسب القناة"
          aria-haspopup="menu"
          aria-expanded={isFilterOpen}
          title="تصفية حسب القناة"
          className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            hasChannelFilter
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-border bg-dashboard-bg/70 text-muted-foreground hover:bg-dashboard-bg hover:text-foreground"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
          {hasChannelFilter && (
            <span
              className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary"
              aria-hidden="true"
            />
          )}
        </button>

        {isFilterOpen && (
          <div
            role="menu"
            aria-label="تصفية القنوات"
            className="absolute left-0 top-full z-30 mt-2 w-44 rounded-xl border border-border bg-surface p-1.5 shadow-lg"
          >
            <p className="px-2.5 py-1.5 text-[11px] font-semibold text-muted-foreground">
              القناة
            </p>
            {CHANNEL_OPTIONS.map((option) => {
              const isSelected = channelFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => {
                    onChannelFilterChange(option.value);
                    setIsFilterOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-right text-xs font-medium transition-colors ${
                    isSelected
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-dashboard-bg"
                  }`}
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
