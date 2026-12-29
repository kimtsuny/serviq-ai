"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Settings, User } from "lucide-react";

interface UserProfileMenuProps {
  name?: string;
  role?: string;
}

export function UserProfileMenu({
  name = "محمد",
  role = "مدير المتجر",
}: UserProfileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        dir="ltr"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="user-profile-menu"
        aria-label={`قائمة الحساب: ${name}`}
        className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-dashboard-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:gap-3"
      >
        <span className="hidden flex-col items-end text-right sm:flex">
          <span
            dir="rtl"
            className="text-sm font-semibold leading-tight text-foreground"
          >
            {name}
          </span>
          <span
            dir="rtl"
            className="mt-0.5 text-xs leading-tight text-muted-foreground"
          >
            {role}
          </span>
        </span>

        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-slate-100 text-slate-600"
          aria-hidden="true"
        >
          <User className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </span>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
          strokeWidth={1.85}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id="user-profile-menu"
          role="menu"
          dir="rtl"
          aria-label="خيارات الحساب"
          className="absolute right-0 top-full z-40 mt-2 w-52 rounded-xl border border-border bg-surface p-1.5 shadow-lg"
        >
          <div className="mb-1 border-b border-border px-3 py-2 sm:hidden">
            <p className="text-sm font-semibold text-foreground">{name}</p>
            <p className="text-xs text-muted-foreground">{role}</p>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={closeMenu}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-right text-sm text-foreground transition-colors hover:bg-dashboard-bg focus-visible:bg-dashboard-bg focus-visible:outline-none"
          >
            <User
              className="h-4 w-4 shrink-0 text-muted-foreground"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>الملف الشخصي</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={closeMenu}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-right text-sm text-foreground transition-colors hover:bg-dashboard-bg focus-visible:bg-dashboard-bg focus-visible:outline-none"
          >
            <Settings
              className="h-4 w-4 shrink-0 text-muted-foreground"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>إعدادات الحساب</span>
          </button>

          <div className="my-1 border-t border-border" role="separator" />

          <button
            type="button"
            role="menuitem"
            onClick={closeMenu}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-right text-sm text-rose-600 transition-colors hover:bg-rose-50 focus-visible:bg-rose-50 focus-visible:outline-none"
          >
            <LogOut
              className="h-4 w-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      )}
    </div>
  );
}
