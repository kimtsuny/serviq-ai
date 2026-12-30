"use client";

import { useEffect, useRef } from "react";
import type { Customer } from "../../types/customer";
import type { Message } from "../../types/message";
import { formatDayHeading } from "../../utils/conversation.utils";
import { MessageBubble } from "./MessageBubble";

interface MessageListProps {
  conversationId: string;
  messages: readonly Message[];
  customer: Customer | null;
  referenceDate: string;
}

export function MessageList({
  conversationId,
  messages,
  customer,
  referenceDate,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
  }, [conversationId, messages.length]);

  const groupedMessages: { dayLabel: string; items: Message[] }[] = [];

  for (const message of messages) {
    const dayLabel = formatDayHeading(message.createdAt, referenceDate);
    const lastGroup = groupedMessages[groupedMessages.length - 1];
    if (lastGroup && lastGroup.dayLabel === dayLabel) {
      lastGroup.items.push(message);
    } else {
      groupedMessages.push({ dayLabel, items: [message] });
    }
  }

  return (
    <div
      role="log"
      aria-live="polite"
      aria-label="سجل المحادثة"
      className="min-h-0 flex-1 overflow-y-auto bg-dashboard-bg/45 px-4 py-4 [scrollbar-width:thin] sm:px-5"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        {groupedMessages.map((group, groupIndex) => (
          <div key={`${group.dayLabel}-${groupIndex}`} className="space-y-3.5">
            {group.dayLabel && (
              <div className="flex justify-center">
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-semibold text-muted-foreground">
                  {group.dayLabel}
                </span>
              </div>
            )}

            {group.items.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                customer={customer}
              />
            ))}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
