import { StickyNote } from "lucide-react";
import type { Message } from "../../types/message";
import { formatTimeShort } from "../../utils/conversation.utils";

interface InternalNoteProps {
  message: Message;
}

export function InternalNote({ message }: InternalNoteProps) {
  return (
    <div className="flex justify-center">
      <article
        aria-label="ملاحظة داخلية غير مرئية للعميل"
        className="w-full max-w-[92%] rounded-xl border border-dashed border-warning/60 bg-warning/10 px-3.5 py-2.5 text-sm sm:max-w-[82%]"
      >
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#9A630A]">
            <StickyNote className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>ملاحظة داخلية — لا تظهر للعميل</span>
          </span>
          <span className="text-[#9A630A]/80">
            {message.senderName} •{" "}
            <span className="tabular-nums">{formatTimeShort(message.createdAt)}</span>
          </span>
        </div>
        <p className="whitespace-pre-wrap leading-relaxed text-foreground">
          {message.content}
        </p>
      </article>
    </div>
  );
}
