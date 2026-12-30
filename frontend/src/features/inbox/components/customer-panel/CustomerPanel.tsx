"use client";

import { ChevronLeft, History, X } from "lucide-react";
import type { ChannelType } from "../../types/conversation";
import type { Customer } from "../../types/customer";
import { getStatusLabel } from "../../utils/conversation.utils";
import { CustomerNotes } from "./CustomerNotes";
import { CustomerOrders } from "./CustomerOrders";
import { CustomerProfile } from "./CustomerProfile";

interface CustomerPanelProps {
  customer: Customer | null;
  currentChannel: ChannelType;
  onAddNote: (content: string) => void;
  onCollapse?: () => void;
  onCloseDrawer?: () => void;
  isDrawer?: boolean;
}

export function CustomerPanel({
  customer,
  currentChannel,
  onAddNote,
  onCollapse,
  onCloseDrawer,
  isDrawer = false,
}: CustomerPanelProps) {
  return (
    <aside
      aria-label="معلومات العميل"
      className={`flex h-full min-h-0 flex-col bg-surface ${
        isDrawer ? "rounded-2xl border border-border shadow-xl" : ""
      }`}
    >
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
        <h2 className="text-sm font-bold text-foreground">معلومات العميل</h2>

        {onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="طي لوحة معلومات العميل"
            title="طي اللوحة"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-dashboard-bg hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        {onCloseDrawer && (
          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label="إغلاق معلومات العميل"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-dashboard-bg hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {customer ? (
        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
          <CustomerProfile customer={customer} currentChannel={currentChannel} />

          <CustomerOrders orders={customer.orders} />

          {customer.previousConversations.length > 0 && (
            <div className="space-y-2.5 border-b border-border p-4">
              <div className="flex items-center gap-1.5">
                <History
                  className="h-3.5 w-3.5 text-muted-foreground"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
                <h3 className="text-xs font-bold text-foreground">
                  المحادثات السابقة ({customer.previousConversations.length})
                </h3>
              </div>
              <ul className="space-y-2">
                {customer.previousConversations.map((prev) => (
                  <li
                    key={prev.id}
                    className="rounded-xl border border-border bg-dashboard-bg/45 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        dir="ltr"
                        className="font-mono text-[11px] font-semibold text-foreground"
                      >
                        {prev.referenceCode}
                      </span>
                      <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-medium text-muted-foreground border border-border">
                        {getStatusLabel(prev.status)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
                      {prev.summary}
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground tabular-nums">
                      {prev.date.replaceAll("-", "/")}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <CustomerNotes notes={customer.notes} onAddNote={onAddNote} />
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center p-6 text-center text-xs text-muted-foreground">
          اختر محادثة لعرض بيانات العميل وطلباته.
        </div>
      )}
    </aside>
  );
}
