import { MessageSquareText } from "lucide-react";

export function InboxPageHeader() {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
        aria-hidden="true"
      >
        <MessageSquareText className="h-5 w-5" strokeWidth={1.9} />
      </span>
      <div className="min-w-0">
        <h1 className="truncate text-lg font-bold leading-tight text-foreground sm:text-xl">
          المحادثات
        </h1>
        <p className="mt-0.5 truncate text-xs text-muted-foreground sm:text-[13px]">
          إدارة جميع محادثات العملاء من مكان واحد
        </p>
      </div>
    </div>
  );
}
