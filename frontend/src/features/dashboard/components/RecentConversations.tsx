import { ArrowLeft, Bot, Check, Clock, UserRound } from "lucide-react";
import type { RecentConversationItem } from "../types/dashboard";

interface RecentConversationsProps {
  conversations: readonly RecentConversationItem[];
}

export function RecentConversations({
  conversations,
}: RecentConversationsProps) {
  return (
    <section
      aria-labelledby="recent-conversations-heading"
      className="flex h-full min-w-0 flex-col rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2
          id="recent-conversations-heading"
          className="text-base font-bold text-foreground"
        >
          آخر المحادثات
        </h2>

        <button
          type="button"
          disabled
          aria-disabled="true"
          title="صفحة المحادثات قيد التطوير"
          className="inline-flex cursor-not-allowed items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-primary/60"
        >
          <span>عرض الكل</span>
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <div className="-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
        <table className="w-full min-w-[540px] border-collapse text-right">
          <thead>
            <tr className="border-b border-border text-xs font-semibold text-muted-foreground">
              <th scope="col" className="pb-3 pe-4 font-semibold">
                العميل
              </th>
              <th scope="col" className="pb-3 px-3 font-semibold">
                آخر رسالة
              </th>
              <th scope="col" className="pb-3 px-3 font-semibold">
                الحالة
              </th>
              <th scope="col" className="pb-3 ps-3 font-semibold">
                المسؤول
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {conversations.map((conversation) => {
              const isResolved = conversation.status === "resolved";
              const isAI = conversation.assigneeType === "ai";

              return (
                <tr
                  key={conversation.id}
                  className="text-sm transition-colors hover:bg-dashboard-bg/40"
                >
                  <td className="py-3.5 pe-4">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-dashboard-bg text-slate-500"
                        aria-hidden="true"
                      >
                        <UserRound className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {conversation.customerName}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {conversation.relativeTime}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="max-w-[240px] px-3 py-3.5 text-foreground">
                    <span className="line-clamp-1">{conversation.lastMessage}</span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        isResolved
                          ? "bg-success/10 text-success"
                          : "bg-warning/15 text-[#B9770E]"
                      }`}
                    >
                      {isResolved ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                      )}
                      <span>{conversation.statusLabel}</span>
                    </span>
                  </td>

                  <td className="whitespace-nowrap py-3.5 ps-3">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-dashboard-bg px-2.5 py-1 text-xs font-medium text-foreground">
                      {isAI ? (
                        <Bot
                          className="h-3.5 w-3.5 text-primary"
                          strokeWidth={1.9}
                          aria-hidden="true"
                        />
                      ) : (
                        <UserRound
                          className="h-3.5 w-3.5 text-slate-500"
                          strokeWidth={1.9}
                          aria-hidden="true"
                        />
                      )}
                      <span>{conversation.assigneeName}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
