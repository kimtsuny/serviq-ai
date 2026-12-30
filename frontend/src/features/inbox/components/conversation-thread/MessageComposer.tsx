"use client";

import { useRef, useState } from "react";
import { Paperclip, Send, Sparkles, StickyNote, X } from "lucide-react";
import type { ComposerMode } from "../../types/inbox";

interface MessageComposerProps {
  composerMode: ComposerMode;
  onComposerModeChange: (mode: ComposerMode) => void;
  activeSuggestion: string | null;
  onRequestAISuggestion: () => void;
  onClearAISuggestion: () => void;
  onSend: (content: string, attachmentName?: string | null) => void;
}

export function MessageComposer({
  composerMode,
  onComposerModeChange,
  activeSuggestion,
  onRequestAISuggestion,
  onClearAISuggestion,
  onSend,
}: MessageComposerProps) {
  const [draft, setDraft] = useState("");
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isNoteMode = composerMode === "internal_note";
  const canSend = draft.trim().length > 0 || (!isNoteMode && Boolean(attachmentName));

  const submitMessage = () => {
    if (!canSend) return;
    onSend(draft, isNoteMode ? null : attachmentName);
    setDraft("");
    setAttachmentName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleInsertSuggestion = () => {
    if (!activeSuggestion) return;
    setDraft(activeSuggestion);
    onComposerModeChange("reply");
    onClearAISuggestion();
    textareaRef.current?.focus();
  };

  return (
    <div className="shrink-0 border-t border-border bg-surface">
      {activeSuggestion && (
        <div className="border-b border-primary/20 bg-primary/[0.06] px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>اقتراح رد بالذكاء الاصطناعي (محاكاة تجريبية)</span>
              </div>
              <p className="text-xs leading-relaxed text-foreground">
                {activeSuggestion}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleInsertSuggestion}
                  className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span>إدراج في المحرر</span>
                </button>
                <button
                  type="button"
                  onClick={onClearAISuggestion}
                  className="inline-flex h-7 items-center rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  تجاهل
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearAISuggestion}
              aria-label="إغلاق اقتراح الذكاء الاصطناعي"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="p-3 sm:px-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-border bg-dashboard-bg/70 p-0.5">
            <button
              type="button"
              onClick={() => onComposerModeChange("reply")}
              aria-pressed={!isNoteMode}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                !isNoteMode
                  ? "bg-surface text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              رد للعميل
            </button>
            <button
              type="button"
              onClick={() => onComposerModeChange("internal_note")}
              aria-pressed={isNoteMode}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                isNoteMode
                  ? "bg-warning/20 text-[#9A630A]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <StickyNote className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
              <span>ملاحظة داخلية</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onRequestAISuggestion}
            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/[0.08] px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            <span>اقتراح رد بالذكاء</span>
          </button>
        </div>

        <div
          className={`rounded-xl border transition-colors ${
            isNoteMode
              ? "border-warning/60 bg-warning/[0.08] focus-within:ring-2 focus-within:ring-warning/20"
              : "border-border bg-dashboard-bg/50 focus-within:border-primary focus-within:bg-surface focus-within:ring-2 focus-within:ring-primary/15"
          }`}
        >
          {attachmentName && !isNoteMode && (
            <div className="flex items-center gap-2 px-3 pt-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-foreground">
                <Paperclip className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span className="max-w-[200px] truncate" dir="ltr">
                  {attachmentName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAttachmentName(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  aria-label="إزالة المرفق"
                  className="text-muted-foreground hover:text-danger"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            </div>
          )}

          <textarea
            ref={textareaRef}
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submitMessage();
              }
            }}
            placeholder={
              isNoteMode
                ? "اكتب ملاحظة داخلية لفريقك (لا تظهر للعميل)..."
                : "اكتب رسالتك هنا... (Enter للإرسال، Shift+Enter لسطر جديد)"
            }
            aria-label={isNoteMode ? "كتابة ملاحظة داخلية" : "كتابة رد للعميل"}
            className="w-full resize-none bg-transparent px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />

          <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5">
            <div className="flex items-center gap-1">
              <input
                ref={fileInputRef}
                type="file"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    setAttachmentName(file.name);
                    if (isNoteMode) onComposerModeChange("reply");
                  }
                }}
              />
              {!isNoteMode && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="إرفاق ملف"
                  title="إرفاق ملف (معاينة محلية)"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Paperclip className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                </button>
              )}
              {isNoteMode && (
                <span className="px-1 text-[11px] font-medium text-[#9A630A]">
                  لن تصل هذه الملاحظة إلى العميل
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={submitMessage}
              disabled={!canSend}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-45 ${
                isNoteMode
                  ? "bg-warning text-[#3B2600] hover:bg-[#D4922F] focus-visible:ring-warning"
                  : "bg-primary hover:bg-primary-hover focus-visible:ring-primary"
              }`}
            >
              <span>{isNoteMode ? "إضافة ملاحظة" : "إرسال"}</span>
              <Send className="h-3.5 w-3.5 rotate-180" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
