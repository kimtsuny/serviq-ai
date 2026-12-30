import { Bot, ExternalLink, Paperclip, UserRound } from "lucide-react";
import type { Customer } from "../../types/customer";
import type { Message } from "../../types/message";
import {
  AVATAR_TONE_CLASSES,
  formatTimeShort,
} from "../../utils/conversation.utils";
import { InternalNote } from "./InternalNote";

interface MessageBubbleProps {
  message: Message;
  customer: Customer | null;
}

export function MessageBubble({ message, customer }: MessageBubbleProps) {
  if (message.isInternal) {
    return <InternalNote message={message} />;
  }

  if (message.senderType === "system") {
    return (
      <div className="flex justify-center py-1">
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-center text-[11px] font-medium text-muted-foreground">
          {message.content}
        </span>
      </div>
    );
  }

  const time = formatTimeShort(message.createdAt);

  if (message.senderType === "customer") {
    return (
      <div className="flex items-end justify-start gap-2.5">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
            customer
              ? AVATAR_TONE_CLASSES[customer.avatarTone]
              : "border-border bg-surface text-muted-foreground"
          }`}
          aria-hidden="true"
        >
          {customer?.initials ?? "؟"}
        </span>

        <div className="max-w-[82%] space-y-1 sm:max-w-[72%]">
          <div className="rounded-2xl rounded-br-sm border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground shadow-2xs">
            <p className="whitespace-pre-wrap leading-relaxed">
              {message.content}
            </p>
          </div>
          <div className="flex items-center gap-2 px-1 text-[11px] text-muted-foreground">
            <span>{message.senderName}</span>
            <span className="tabular-nums">{time}</span>
          </div>
        </div>
      </div>
    );
  }

  if (message.senderType === "ai") {
    return (
      <div className="flex items-end justify-end gap-2.5">
        <div className="max-w-[82%] space-y-1 sm:max-w-[74%]">
          <div className="rounded-2xl rounded-bl-sm border border-primary/20 bg-primary/[0.08] px-3.5 py-2.5 text-sm text-foreground">
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-primary">
              <span>{message.senderName}</span>
              <span className="rounded bg-primary/15 px-1 py-0.5 text-[9px] leading-none">
                AI
              </span>
            </div>
            <p className="whitespace-pre-wrap leading-relaxed">
              {message.content}
            </p>

            {message.actionLink && (
              <div className="mt-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-primary/25 bg-surface px-3 py-1.5 text-xs font-semibold text-primary">
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  <span>{message.actionLink.label}</span>
                </span>
              </div>
            )}
          </div>
          <p className="px-1 text-left text-[11px] text-muted-foreground tabular-nums">
            {time}
          </p>
        </div>

        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary"
          aria-hidden="true"
        >
          <Bot className="h-4 w-4" strokeWidth={1.9} />
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-end justify-end gap-2.5">
      <div className="max-w-[82%] space-y-1 sm:max-w-[74%]">
        <div className="rounded-2xl rounded-bl-sm bg-primary px-3.5 py-2.5 text-sm text-white shadow-xs">
          <p className="whitespace-pre-wrap leading-relaxed">
            {message.content}
          </p>
          {message.attachmentName && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium text-white">
              <Paperclip className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[180px]" dir="ltr">
                {message.attachmentName}
              </span>
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-2 px-1 text-[11px] text-muted-foreground">
          <span>{message.senderName}</span>
          <span className="tabular-nums">{time}</span>
        </div>
      </div>

      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-dashboard-bg text-slate-600"
        aria-hidden="true"
      >
        <UserRound className="h-4 w-4" strokeWidth={1.85} />
      </span>
    </div>
  );
}
