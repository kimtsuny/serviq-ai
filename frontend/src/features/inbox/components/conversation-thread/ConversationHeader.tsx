"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bot,
  Check,
  CheckCheck,
  Clock,
  Copy,
  Globe,
  MailOpen,
  MessageCircle,
  MoreVertical,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  UserCheck,
  UserRound,
} from "lucide-react";
import type { Conversation } from "../../types/conversation";
import type { Customer } from "../../types/customer";
import {
  AVATAR_TONE_CLASSES,
  getAssignmentLabel,
  getChannelLabel,
  getStatusLabel,
} from "../../utils/conversation.utils";

interface ConversationHeaderProps {
  conversation: Conversation;
  customer: Customer | null;
  isCustomerPanelOpen: boolean;
  onBackMobile: () => void;
  onTakeOver: () => void;
  onResumeAI: () => void;
  onResolve: () => void;
  onReopen: () => void;
  onMarkUnread: () => void;
  onToggleCustomerPanel: () => void;
}

export function ConversationHeader({
  conversation,
  customer,
  isCustomerPanelOpen,
  onBackMobile,
  onTakeOver,
  onResumeAI,
  onResolve,
  onReopen,
  onMarkUnread,
  onToggleCustomerPanel,
}: ConversationHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const isWhatsApp = conversation.channel === "whatsapp";
  const isResolved = conversation.status === "resolved";
  const isWaitingForHuman = conversation.aiStatus === "waiting_for_human";
  const isAI = conversation.assignmentType === "ai" && !isWaitingForHuman;
  const isHuman = conversation.assignmentType === "human" && !isWaitingForHuman;

  const handleCopyCode = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(conversation.referenceCode).catch(() => {});
    }
    setCopiedId(true);
    setIsMenuOpen(false);
    setTimeout(() => setCopiedId(false), 1800);
  };

  return (
    <header className="shrink-0 space-y-2.5 border-b border-border bg-surface px-4 py-3 sm:px-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onBackMobile}
            aria-label="العودة إلى قائمة المحادثات"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-dashboard-bg lg:hidden"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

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
              className={`absolute -bottom-0.5 -start-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-surface text-white ${
                isWhatsApp ? "bg-success" : "bg-sky-600"
              }`}
              aria-hidden="true"
            >
              {isWhatsApp ? (
                <MessageCircle className="h-2.5 w-2.5" strokeWidth={2.4} />
              ) : (
                <Globe className="h-2.5 w-2.5" strokeWidth={2.2} />
              )}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-sm font-bold text-foreground sm:text-[15px]">
                {customer?.name ?? "عميل"}
              </h2>
              <span
                dir="ltr"
                className="hidden font-mono text-xs text-muted-foreground sm:inline"
              >
                {conversation.referenceCode}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {getChannelLabel(conversation.channel)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleCustomerPanel}
            aria-label={
              isCustomerPanelOpen
                ? "إخفاء معلومات العميل"
                : "إظهار معلومات العميل"
            }
            aria-expanded={isCustomerPanelOpen}
            title={
              isCustomerPanelOpen
                ? "إخفاء معلومات العميل"
                : "إظهار معلومات العميل"
            }
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isCustomerPanelOpen
                ? "border-primary/25 bg-primary/10 text-primary"
                : "border-border bg-surface text-muted-foreground hover:bg-dashboard-bg hover:text-foreground"
            }`}
          >
            {isCustomerPanelOpen ? (
              <PanelLeftClose className="h-4 w-4 hidden xl:block" aria-hidden="true" />
            ) : (
              <PanelLeftOpen className="h-4 w-4 hidden xl:block" aria-hidden="true" />
            )}
            <UserRound className="h-4 w-4 xl:hidden" aria-hidden="true" />
          </button>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label="خيارات إضافية للمحادثة"
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-dashboard-bg hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <MoreVertical className="h-4 w-4" aria-hidden="true" />
            </button>

            {isMenuOpen && (
              <div
                role="menu"
                aria-label="إجراءات المحادثة"
                className="absolute left-0 top-full z-30 mt-1.5 w-48 rounded-xl border border-border bg-surface p-1.5 shadow-lg"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onMarkUnread();
                    setIsMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-right text-xs font-medium text-foreground transition-colors hover:bg-dashboard-bg"
                >
                  <MailOpen className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  <span>تمييز كغير مقروءة</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleCopyCode}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-right text-xs font-medium text-foreground transition-colors hover:bg-dashboard-bg"
                >
                  {copiedId ? (
                    <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  )}
                  <span>{copiedId ? "تم النسخ" : "نسخ رقم المحادثة"}</span>
                </button>

                <div className="my-1 border-t border-border" role="separator" />

                {isResolved ? (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onReopen();
                      setIsMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-right text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>إعادة فتح المحادثة</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onResolve();
                      setIsMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-right text-xs font-medium text-success transition-colors hover:bg-success/10"
                  >
                    <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>إغلاق المحادثة (تم الحل)</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              isResolved
                ? "bg-dashboard-bg text-muted-foreground"
                : conversation.status === "pending"
                  ? "bg-warning/15 text-[#B9770E]"
                  : "bg-success/10 text-success"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isResolved
                  ? "bg-muted-foreground"
                  : conversation.status === "pending"
                    ? "bg-warning"
                    : "bg-success"
              }`}
              aria-hidden="true"
            />
            <span>{getStatusLabel(conversation.status)}</span>
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              isWaitingForHuman
                ? "bg-warning/18 text-[#B9770E]"
                : isAI
                  ? "bg-primary/10 text-primary"
                  : isHuman
                    ? "bg-sky-500/12 text-sky-700"
                    : "bg-dashboard-bg text-muted-foreground"
            }`}
          >
            {isWaitingForHuman ? (
              <Clock className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
            ) : isAI ? (
              <Bot className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <UserRound className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
            )}
            <span>
              {getAssignmentLabel(
                conversation.assignmentType,
                conversation.assigneeName,
                isWaitingForHuman
              )}
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!isResolved && !isHuman && (
            <button
              type="button"
              onClick={onTakeOver}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <UserCheck className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              <span>تسليم لموظف</span>
            </button>
          )}

          {!isResolved && isHuman && (
            <button
              type="button"
              onClick={onResumeAI}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/10 px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Bot className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              <span>استعادة للذكاء</span>
            </button>
          )}

          {isResolved ? (
            <button
              type="button"
              onClick={onReopen}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/30 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              <span>إعادة فتح</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onResolve}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-success/25 bg-success/10 px-2.5 text-xs font-semibold text-success transition-colors hover:bg-success/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success"
            >
              <CheckCheck className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              <span>تم الحل</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
