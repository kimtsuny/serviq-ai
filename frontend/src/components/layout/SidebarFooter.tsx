import { Store } from "lucide-react";

interface SidebarFooterProps {
  storeName?: string;
  isConnected?: boolean;
}

export function SidebarFooter({
  storeName = "متجر الأزياء",
  isConnected = true,
}: SidebarFooterProps) {
  const statusLabel = isConnected ? "متصل" : "غير متصل";
  const statusSummary = `${storeName} — ${statusLabel}`;

  return (
    <div className="mt-auto border-t border-white/10 p-3">
      <div
        dir="ltr"
        title={statusSummary}
        aria-label={statusSummary}
        className="flex items-center gap-3 rounded-xl border border-white/10 bg-sidebar-surface px-3 py-2.5 group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:border-transparent group-data-[collapsed=true]/sidebar:bg-transparent group-data-[collapsed=true]/sidebar:px-0 group-data-[collapsed=true]/sidebar:py-1"
      >
        <div
          className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 group-data-[collapsed=true]/sidebar:bg-sidebar-surface"
          aria-hidden="true"
        >
          <Store className="h-4.5 w-4.5" strokeWidth={1.75} />
          <span
            className={`absolute -right-0.5 -top-0.5 hidden h-2.5 w-2.5 rounded-full ring-2 ring-sidebar-bg group-data-[collapsed=true]/sidebar:block ${
              isConnected ? "bg-success" : "bg-muted-foreground"
            }`}
          />
        </div>

        <div className="min-w-0 flex-1 text-left group-data-[collapsed=true]/sidebar:hidden">
          <p
            dir="rtl"
            className="truncate text-left text-sm font-semibold text-white"
          >
            {storeName}
          </p>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                isConnected ? "bg-success" : "bg-muted-foreground"
              }`}
              aria-hidden="true"
            />
            <span dir="rtl">{statusLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
