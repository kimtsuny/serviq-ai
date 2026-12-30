"use client";

import { MessageSquare } from "lucide-react";
import type { Conversation } from "../../types/conversation";
import type { Customer } from "../../types/customer";
import type { ComposerMode } from "../../types/inbox";
import type { Message } from "../../types/message";
import { ConversationHeader } from "./ConversationHeader";
import { MessageComposer } from "./MessageComposer";
import { MessageList } from "./MessageList";

interface ConversationThreadProps {
  conversation: Conversation | null;
  customer: Customer | null;
  messages: readonly Message[];
  referenceDate: string;
  isCustomerPanelOpen: boolean;
  composerMode: ComposerMode;
  activeSuggestion: string | null;
  onComposerModeChange: (mode: ComposerMode) => void;
  onBackMobile: () => void;
  onTakeOver: () => void;
  onResumeAI: () => void;
  onResolve: () => void;
  onReopen: () => void;
  onMarkUnread: () => void;
  onToggleCustomerPanel: () => void;
  onRequestAISuggestion: () => void;
  onClearAISuggestion: () => void;
  onSend: (content: string, attachmentName?: string | null) => void;
}

export function ConversationThread({
  conversation,
  customer,
  messages,
  referenceDate,
  isCustomerPanelOpen,
  composerMode,
  activeSuggestion,
  onComposerModeChange,
  onBackMobile,
  onTakeOver,
  onResumeAI,
  onResolve,
  onReopen,
  onMarkUnread,
  onToggleCustomerPanel,
  onRequestAISuggestion,
  onClearAISuggestion,
  onSend,
}: ConversationThreadProps) {
  if (!conversation) {
    return (
      <section
        aria-label="المحادثة المحددة"
        className="flex h-full min-h-0 flex-col items-center justify-center bg-dashboard-bg/35 p-6 text-center"
      >
        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <MessageSquare className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <h2 className="text-base font-bold text-foreground">
          اختر محادثة لعرض التفاصيل
        </h2>
        <p className="mt-1 max-w-xs text-xs text-muted-foreground">
          اختر إحدى المحادثات من القائمة لعرض الرسائل وسجل العميل والتفاعل معها.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="سجل المحادثة النشطة"
      className="flex h-full min-h-0 flex-col overflow-hidden bg-surface"
    >
      <ConversationHeader
        conversation={conversation}
        customer={customer}
        isCustomerPanelOpen={isCustomerPanelOpen}
        onBackMobile={onBackMobile}
        onTakeOver={onTakeOver}
        onResumeAI={onResumeAI}
        onResolve={onResolve}
        onReopen={onReopen}
        onMarkUnread={onMarkUnread}
        onToggleCustomerPanel={onToggleCustomerPanel}
      />

      <MessageList
        conversationId={conversation.id}
        messages={messages}
        customer={customer}
        referenceDate={referenceDate}
      />

      <MessageComposer
        composerMode={composerMode}
        onComposerModeChange={onComposerModeChange}
        activeSuggestion={activeSuggestion}
        onRequestAISuggestion={onRequestAISuggestion}
        onClearAISuggestion={onClearAISuggestion}
        onSend={onSend}
      />
    </section>
  );
}
