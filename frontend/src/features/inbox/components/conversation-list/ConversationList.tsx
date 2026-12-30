"use client";

import { MessageSquareDashed } from "lucide-react";
import { INBOX_FILTER_TABS } from "../../data/inbox.mock";
import type { Conversation } from "../../types/conversation";
import type { Customer } from "../../types/customer";
import type { ChannelFilter, ConversationFilter } from "../../types/inbox";
import { ConversationFilters } from "./ConversationFilters";
import { ConversationItem } from "./ConversationItem";
import { ConversationSearch } from "./ConversationSearch";

interface ConversationListProps {
  conversations: readonly Conversation[];
  totalCount: number;
  customers: Record<string, Customer>;
  selectedConversationId: string | null;
  activeFilter: ConversationFilter;
  channelFilter: ChannelFilter;
  searchQuery: string;
  filterCounts: Record<ConversationFilter, number>;
  referenceDate: string;
  onSelectConversation: (conversationId: string) => void;
  onFilterChange: (filter: ConversationFilter) => void;
  onChannelFilterChange: (channel: ChannelFilter) => void;
  onSearchChange: (value: string) => void;
}

export function ConversationList({
  conversations,
  totalCount,
  customers,
  selectedConversationId,
  activeFilter,
  channelFilter,
  searchQuery,
  filterCounts,
  referenceDate,
  onSelectConversation,
  onFilterChange,
  onChannelFilterChange,
  onSearchChange,
}: ConversationListProps) {
  return (
    <section
      aria-label="قائمة المحادثات"
      className="flex h-full min-h-0 flex-col bg-surface"
    >
      <div className="shrink-0 space-y-2.5 border-b border-border px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-foreground">قائمة المحادثات</h2>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/12 px-1.5 text-[11px] font-bold text-primary tabular-nums">
              {totalCount}
            </span>
          </div>
          {conversations.length !== totalCount && (
            <span className="text-xs text-muted-foreground tabular-nums">
              {conversations.length} نتيجة
            </span>
          )}
        </div>

        <ConversationFilters
          tabs={INBOX_FILTER_TABS}
          activeFilter={activeFilter}
          filterCounts={filterCounts}
          onFilterChange={onFilterChange}
        />

        <ConversationSearch
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          channelFilter={channelFilter}
          onChannelFilterChange={onChannelFilterChange}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2 [scrollbar-width:thin]">
        {conversations.length > 0 ? (
          <ul className="space-y-1">
            {conversations.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                customer={customers[conversation.customerId]}
                isSelected={conversation.id === selectedConversationId}
                referenceDate={referenceDate}
                onSelect={onSelectConversation}
              />
            ))}
          </ul>
        ) : (
          <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-2 px-4 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-dashboard-bg text-muted-foreground">
              <MessageSquareDashed className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-foreground">
              لا توجد محادثات مطابقة
            </p>
            <p className="text-xs text-muted-foreground">
              جرّب تغيير الفلتر أو البحث بكلمة مختلفة.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
