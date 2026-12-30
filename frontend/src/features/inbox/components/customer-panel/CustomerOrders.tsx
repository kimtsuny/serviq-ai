import { Package } from "lucide-react";
import type { CustomerOrder } from "../../types/customer";
import {
  formatCurrencyAmount,
  getOrderStatusClasses,
} from "../../utils/conversation.utils";

interface CustomerOrdersProps {
  orders: readonly CustomerOrder[];
}

export function CustomerOrders({ orders }: CustomerOrdersProps) {
  return (
    <div className="space-y-3 border-b border-border p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold text-foreground">
          الطلبات ({orders.length})
        </h3>
      </div>

      {orders.length > 0 ? (
        <ul className="space-y-2">
          {orders.map((order) => (
            <li
              key={order.id}
              className="rounded-xl border border-border bg-dashboard-bg/45 p-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground"
                    aria-hidden="true"
                  >
                    <Package className="h-3.5 w-3.5" strokeWidth={1.85} />
                  </span>
                  <div className="min-w-0">
                    <p
                      dir="ltr"
                      className="truncate text-right font-mono text-xs font-bold text-foreground"
                    >
                      {order.referenceCode}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                      {order.date.replaceAll("-", "/")}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${getOrderStatusClasses(
                    order.status
                  )}`}
                >
                  {order.statusLabel}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-1.5 text-[11px]">
                <span className="text-muted-foreground">الإجمالي</span>
                <span className="font-bold text-foreground tabular-nums">
                  {formatCurrencyAmount(order.amount, order.currency)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl bg-dashboard-bg/50 px-3 py-3 text-center text-xs text-muted-foreground">
          لا توجد طلبات مسجلة لهذا العميل.
        </p>
      )}
    </div>
  );
}
