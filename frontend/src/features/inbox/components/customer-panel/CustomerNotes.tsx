"use client";

import { useState } from "react";
import { Plus, StickyNote, X } from "lucide-react";
import type { CustomerNote } from "../../types/customer";
import { formatShortDate } from "../../utils/conversation.utils";

interface CustomerNotesProps {
  notes: readonly CustomerNote[];
  onAddNote: (content: string) => void;
}

export function CustomerNotes({ notes, onAddNote }: CustomerNotesProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [draft, setDraft] = useState("");

  const handleSubmit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAddNote(trimmed);
    setDraft("");
    setIsAdding(false);
  };

  return (
    <div className="space-y-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <StickyNote
            className="h-3.5 w-3.5 text-warning"
            strokeWidth={2}
            aria-hidden="true"
          />
          <h3 className="text-xs font-bold text-foreground">ملاحظات داخلية</h3>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          aria-label={isAdding ? "إلغاء إضافة ملاحظة" : "إضافة ملاحظة جديدة"}
          className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-dashboard-bg/60 text-foreground transition-colors hover:border-primary/30 hover:text-primary"
        >
          {isAdding ? (
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {isAdding && (
        <div className="space-y-2 rounded-xl border border-warning/50 bg-warning/[0.08] p-2.5">
          <textarea
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="أضف ملاحظة داخلية عن العميل..."
            aria-label="نص الملاحظة الداخلية"
            className="w-full resize-none bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setDraft("");
              }}
              className="rounded-lg px-2 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!draft.trim()}
              className="rounded-lg bg-warning px-2.5 py-1 text-[11px] font-semibold text-[#3B2600] transition-colors hover:bg-[#D4922F] disabled:cursor-not-allowed disabled:opacity-45"
            >
              حفظ
            </button>
          </div>
        </div>
      )}

      {notes.length > 0 ? (
        <ul className="space-y-2">
          {notes.map((note) => (
            <li
              key={note.id}
              className="rounded-xl border border-warning/35 bg-warning/10 p-3 text-xs"
            >
              <p className="leading-relaxed text-foreground">{note.content}</p>
              <p className="mt-1.5 text-[11px] text-[#9A630A]">
                {note.authorName} •{" "}
                <span className="tabular-nums">
                  {formatShortDate(note.createdAt)}
                </span>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        !isAdding && (
          <p className="rounded-xl bg-dashboard-bg/50 px-3 py-3 text-center text-xs text-muted-foreground">
            لا توجد ملاحظات داخلية بعد.
          </p>
        )
      )}
    </div>
  );
}
