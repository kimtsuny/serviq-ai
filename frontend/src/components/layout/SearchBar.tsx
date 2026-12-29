"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

const SEARCH_PLACEHOLDER = "بحث عن محادثة، عميل، أو طلب...";

export function SearchBar() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (window.matchMedia("(min-width: 640px)").matches) {
          desktopInputRef.current?.focus();
        } else {
          setIsMobileOpen(true);
        }
      } else if (event.key === "Escape") {
        if (document.activeElement === desktopInputRef.current) {
          desktopInputRef.current?.blur();
        }
        setIsMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (isMobileOpen) {
      mobileInputRef.current?.focus();
    }
  }, [isMobileOpen]);

  return (
    <>
      <div className="hidden w-full max-w-[480px] sm:block">
        <div
          dir="ltr"
          className="group flex h-10 w-full items-center gap-2 rounded-xl border border-border bg-dashboard-bg/70 px-3 transition-colors hover:border-slate-300 focus-within:border-primary focus-within:bg-surface focus-within:ring-2 focus-within:ring-primary/15"
        >
          <Search
            className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-focus-within:text-primary"
            strokeWidth={1.85}
            aria-hidden="true"
          />
          <kbd
            dir="ltr"
            aria-hidden="true"
            className="hidden shrink-0 items-center rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none text-muted-foreground lg:inline-flex"
          >
            Ctrl + K
          </kbd>
          <input
            ref={desktopInputRef}
            type="text"
            role="searchbox"
            dir="rtl"
            placeholder={SEARCH_PLACEHOLDER}
            aria-label="بحث عن محادثة، عميل، أو طلب"
            className="min-w-0 flex-1 bg-transparent text-right text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsMobileOpen(true)}
        aria-label="فتح البحث"
        aria-expanded={isMobileOpen}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-dashboard-bg/70 text-foreground transition-colors hover:bg-dashboard-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:hidden"
      >
        <Search className="h-[18px] w-[18px]" strokeWidth={1.85} aria-hidden="true" />
      </button>

      {isMobileOpen && (
        <div
          dir="ltr"
          className="absolute inset-0 z-10 flex items-center gap-2 bg-surface px-4 sm:hidden"
        >
          <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-primary bg-surface px-3 ring-2 ring-primary/15">
            <Search
              className="h-4 w-4 shrink-0 text-primary"
              strokeWidth={1.85}
              aria-hidden="true"
            />
            <input
              ref={mobileInputRef}
              type="text"
              role="searchbox"
              dir="rtl"
              placeholder={SEARCH_PLACEHOLDER}
              aria-label="بحث عن محادثة، عميل، أو طلب"
              className="min-w-0 flex-1 bg-transparent text-right text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            aria-label="إغلاق البحث"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-dashboard-bg hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
