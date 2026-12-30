"use client";

import { useEffect } from "react";
import { useInbox } from "../hooks/useInbox";
import type { Conversation } from "../types/conversation";
import type { Customer } from "../types/customer";
import type { Message } from "../types/message";
import { ConversationList } from "./conversation-list/ConversationList";
import { ConversationThread } from "./conversation-thread/ConversationThread";
import { CustomerPanel } from "./customer-panel/CustomerPanel";
import { InboxPageHeader } from "./page-header/InboxPageHeader";
import { InboxStatistics } from "./statistics/InboxStatistics";

interface InboxLayoutProps {
  initialConversations: Conversation[];
  initialCustomers: Record<string, Customer>;
  initialMessagesByConversation: Record<string, Message[]>;
}

export function InboxLayout({
  initialConversations,
  initialCustomers,
  initialMessagesByConversation,
}: InboxLayoutProps) {
  const inbox = useInbox({
    conversations: initialConversations,
    customers: initialCustomers,
    messagesByConversation: initialMessagesByConversation,
  });

  const { isMobileCustomerDrawerOpen, setIsMobileCustomerDrawerOpen } = inbox;

  useEffect(() => {
    if (!isMobileCustomerDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileCustomerDrawerOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileCustomerDrawerOpen, setIsMobileCustomerDrawerOpen]);

  return (
    <div className="-m-4 flex h-[calc(100dvh-7.5rem)] min-h-[520px] w-[calc(100%+2rem)] flex-col overflow-hidden bg-surface sm:-m-6 sm:h-[calc(100dvh-8rem)] sm:w-[calc(100%+3rem)] md:h-[calc(100dvh-4.5rem)] lg:-m-8 lg:w-[calc(100%+4rem)]">
      {/* Page Introduction + Derived Statistics */}
      <div
        className={`shrink-0 border-b border-border bg-surface px-4 py-3 sm:px-5 xl:flex xl:items-center xl:justify-between xl:gap-6 ${
          inbox.isMobileThreadOpen ? "hidden lg:block" : "block"
        }`}
      >
        <div className="mb-2.5 xl:mb-0">
          <InboxPageHeader />
        </div>
        <InboxStatistics
          filterCounts={inbox.filterCounts}
          activeFilter={inbox.activeFilter}
          onSelectFilter={inbox.setActiveFilter}
        />
      </div>

      {/* Continuous Full-Height Three-Column Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden bg-surface">
        {/* RIGHT column (RTL start): Conversation List (~26%) */}
        <div
          className={`h-full min-h-0 w-full shrink-0 lg:block lg:w-[28%] lg:min-w-[260px] lg:max-w-[330px] lg:border-l lg:border-border xl:w-[26%] ${
            inbox.isMobileThreadOpen ? "hidden" : "block"
          }`}
        >
          <ConversationList
            conversations={inbox.filteredConversations}
            totalCount={inbox.conversations.length}
            customers={inbox.customers}
            selectedConversationId={inbox.selectedConversationId}
            activeFilter={inbox.activeFilter}
            channelFilter={inbox.channelFilter}
            searchQuery={inbox.searchQuery}
            filterCounts={inbox.filterCounts}
            referenceDate={inbox.referenceDate}
            onSelectConversation={inbox.selectConversation}
            onFilterChange={inbox.setActiveFilter}
            onChannelFilterChange={inbox.setChannelFilter}
            onSearchChange={inbox.setSearchQuery}
          />
        </div>

        {/* CENTER column: Conversation Thread (~48%) */}
        <div
          className={`h-full min-h-0 min-w-0 flex-1 lg:block ${
            inbox.isMobileThreadOpen ? "block" : "hidden"
          }`}
        >
          <ConversationThread
            conversation={inbox.selectedConversation}
            customer={inbox.selectedCustomer}
            messages={inbox.selectedMessages}
            referenceDate={inbox.referenceDate}
            isCustomerPanelOpen={inbox.isCustomerPanelOpen}
            composerMode={inbox.composerMode}
            activeSuggestion={inbox.activeSuggestion}
            onComposerModeChange={inbox.setComposerMode}
            onBackMobile={() => inbox.setIsMobileThreadOpen(false)}
            onTakeOver={inbox.handleTakeOver}
            onResumeAI={inbox.handleResumeAI}
            onResolve={inbox.handleResolve}
            onReopen={inbox.handleReopen}
            onMarkUnread={inbox.handleMarkUnread}
            onToggleCustomerPanel={inbox.handleToggleCustomerPanel}
            onRequestAISuggestion={inbox.handleRequestAISuggestion}
            onClearAISuggestion={inbox.handleClearAISuggestion}
            onSend={inbox.handleSendComposer}
          />
        </div>

        {/* LEFT column (RTL end): Customer Context Panel (~26% on xl+) */}
        {inbox.isCustomerPanelOpen && (
          <div className="hidden h-full min-h-0 shrink-0 xl:block xl:w-[26%] xl:min-w-[260px] xl:max-w-[320px] xl:border-r xl:border-border">
            <CustomerPanel
              customer={inbox.selectedCustomer}
              currentChannel={inbox.selectedConversation?.channel ?? "whatsapp"}
              onAddNote={inbox.handleAddCustomerNote}
              onCollapse={() => inbox.setIsCustomerPanelOpen(false)}
            />
          </div>
        )}
      </div>

      {/* Responsive Customer Drawer for < xl */}
      {inbox.isMobileCustomerDrawerOpen && (
        <div
          className="fixed inset-0 z-50 xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="لوحة معلومات العميل"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            aria-hidden="true"
            onClick={() => inbox.setIsMobileCustomerDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 flex w-80 max-w-[90vw] p-3">
            <div className="h-full w-full">
              <CustomerPanel
                isDrawer
                customer={inbox.selectedCustomer}
                currentChannel={inbox.selectedConversation?.channel ?? "whatsapp"}
                onAddNote={inbox.handleAddCustomerNote}
                onCloseDrawer={() => inbox.setIsMobileCustomerDrawerOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
