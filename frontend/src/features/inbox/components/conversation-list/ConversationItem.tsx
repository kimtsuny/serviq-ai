"use client";

import {
  Bot,
  CheckCheck,
  Clock,
  Globe,
  MessageCircle,
  UserRound,
} from "lucide-react";
import type { Conversation } from "../../types/conversation";
import type { Customer } from "../../types/customer";
import {
  AVATAR_TONE_CLASSES,
  formatConversationTimestamp,
  getChannelLabel,
} from "../../utils/conversation.utils";

interface ConversationItemProps {
  conversation: Conversation;
  customer: Customer | undefined;
  isSelected: boolean;
  referenceDate: string;
  onSelect: (conversationId: string) => void;
}

export function ConversationItem({
  conversation,
  customer,
  isSelected,
  referenceDate,
  onSelect,
}: ConversationItemProps) {
  const isWhatsApp = conversation.channel === "whatsapp";
  const isResolved = conversation.status === "resolved";
  const isWaitingForHuman = conversation.aiStatus === "waiting_for_human";
  const isAI = conversation.assignmentType === "ai" && !isWaitingForHuman;
  const isUnassigned = conversation.assignmentType === "unassigned";
  const hasUnread = conversation.unreadCount > 0;
  const timestamp = formatConversationTimestamp(
    conversation.lastMessageAt,
    referenceDate
  );

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(conversation.id)}
        aria-current={isSelected ? "true" : undefined}
        className={`relative flex w-full items-start gap-3 overflow-hidden rounded-xl border px-3 py-3 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          isSelected
            ? "border-primary/25 bg-primary/[0.08]"
            : "border-transparent hover:bg-dashboard-bg/75"
        }`}
      >
        {isSelected && (
          <span
            className="absolute inset-y-2.5 start-0 w-[3px] rounded-e-full bg-primary"
            aria-hidden="true"
          />
        )}

        <div className="relative shrink-0">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full border text-xs font-bold ${
              customer
                ? AVATAR_TONE_CLASSES[customer.avatarTone]
                : "border-border bg-dashboard-bg text-muted-foreground"
            }`}
            aria-hidden="true"
          >
            {customer?.initials ?? "؟"}
          </span>
          <span
            title={getChannelLabel(conversation.channel)}
            aria-label={getChannelLabel(conversation.channel)}
            className={`absolute -bottom-0.5 -start-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-surface text-white ${
              isWhatsApp ? "bg-success" : "bg-sky-600"
            }`}
          >
            {isWhatsApp ? (
              <MessageCircle className="h-2.5 w-2.5" strokeWidth={2.4} aria-hidden="true" />
            ) : (
              <Globe className="h-2.5 w-2.5" strokeWidth={2.2} aria-hidden="true" />
            )}
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`truncate text-sm ${
                hasUnread || isSelected
                  ? "font-bold text-foreground"
                  : "font-semibold text-foreground"
              }`}
            >
              {customer?.name ?? "عميل"}
            </span>
            <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
              {timestamp}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <p
              className={`truncate text-xs ${
                hasUnread
                  ? "font-medium text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              {conversation.lastMessagePreview}
            </p>
            {hasUnread && (
              <span
                aria-label={`${conversation.unreadCount} رسائل غير مقروءة`}
                className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-white tabular-nums"
              >
                {conversation.unreadCount}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {isResolved ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
                <CheckCheck className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                <span>مغلقة</span>
              </span>
            ) : isWaitingForHuman ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-warning/18 px-2 py-0.5 text-[10px] font-semibold text-[#B9770E]">
                <Clock className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                <span>بانتظار موظف</span>
              </span>
            ) : isAI ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                <Bot className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                <span>AI</span>
              </span>
            ) : isUnassigned ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-dashboard-bg px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                <span>غير معينة</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/12 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                <UserRound className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                <span>{conversation.assigneeName ?? "فريقي"}</span>
              </span>
            )}
          </div>
        </div>
      </button>
    </li>
  );
}
