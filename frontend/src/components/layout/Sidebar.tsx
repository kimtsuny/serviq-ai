"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import {
  BotMessageSquare,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { DASHBOARD_NAV_ITEMS } from "@/config/navigation";
import { NAV_ICON_MAP, SidebarNavItem } from "./SidebarNavItem";

interface SidebarProps {
  footer?: React.ReactNode;
}

interface TooltipState {
  label: string;
  top: number;
  left: number;
}

function SidebarBrand({
  isCollapsed = false,
  onNavigate,
}: {
  isCollapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href="/dashboard"
      dir="ltr"
      onClick={onNavigate}
      aria-label="Serviq AI — الرئيسية"
      title={isCollapsed ? "Serviq AI" : undefined}
      className={`flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        isCollapsed ? "justify-center" : "gap-3"
      }`}
    >
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm"
        aria-hidden="true"
      >
        <BotMessageSquare className="h-5 w-5" strokeWidth={1.9} />
      </span>
      {!isCollapsed && (
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="text-lg font-bold tracking-tight text-white">
            Serviq AI
          </span>
          <span
            className="h-2 w-2 rounded-full bg-primary"
            aria-hidden="true"
          />
        </span>
      )}
    </Link>
  );
}

function SidebarNavFallback({ isCollapsed = false }: { isCollapsed?: boolean }) {
  return (
    <ul className="space-y-1">
      {DASHBOARD_NAV_ITEMS.map((item) => {
        const Icon = NAV_ICON_MAP[item.icon];
        return (
          <li key={item.href}>
            <span
              dir="ltr"
              className={`flex items-center rounded-xl border border-transparent text-sm font-medium text-slate-300 ${
                isCollapsed
                  ? "mx-auto h-10 w-full justify-center px-0"
                  : "justify-start gap-3 px-3.5 py-2.5"
              }`}
            >
              <Icon
                className="h-[18px] w-[18px] shrink-0 text-slate-400"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span
                dir="rtl"
                className={isCollapsed ? "sr-only" : "truncate text-left"}
              >
                {item.label}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function SidebarContent({
  footer,
  isCollapsed = false,
  onToggleCollapse,
  onNavigate,
  onClose,
  onTooltipShow,
  onTooltipHide,
}: {
  footer?: React.ReactNode;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  onClose?: () => void;
  onTooltipShow?: (label: string, element: HTMLElement) => void;
  onTooltipHide?: () => void;
}) {
  return (
    <div dir="ltr" className="flex h-full flex-col bg-sidebar-bg text-white">
      <div
        className={`flex shrink-0 border-b border-white/10 ${
          isCollapsed
            ? "flex-col items-center gap-2.5 px-2 py-3.5"
            : "h-16 items-center justify-between gap-2 px-4"
        }`}
      >
        <SidebarBrand isCollapsed={isCollapsed} onNavigate={onNavigate} />

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "توسيع القائمة الجانبية" : "طي القائمة الجانبية"}
            aria-expanded={!isCollapsed}
            aria-controls="desktop-sidebar"
            title={isCollapsed ? "توسيع القائمة" : "طي القائمة"}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-sidebar-surface hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:flex"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>
        )}

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-sidebar-surface hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav
        aria-label="التنقل الرئيسي"
        onScroll={isCollapsed ? onTooltipHide : undefined}
        className={`flex-1 overflow-y-auto py-4 ${
          isCollapsed ? "px-2.5" : "px-3"
        }`}
      >
        <Suspense fallback={<SidebarNavFallback isCollapsed={isCollapsed} />}>
          <ul className="space-y-1">
            {DASHBOARD_NAV_ITEMS.map((item) => (
              <SidebarNavItem
                key={item.href}
                item={item}
                isCollapsed={isCollapsed}
                onNavigate={onNavigate}
                onTooltipShow={onTooltipShow}
                onTooltipHide={onTooltipHide}
              />
            ))}
          </ul>
        </Suspense>
      </nav>

      {footer}
    </div>
  );
}

export function Sidebar({ footer }: SidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  useEffect(() => {
    if (!isMobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileOpen]);

  const closeMobileSidebar = () => setIsMobileOpen(false);

  const toggleCollapse = () => {
    setTooltip(null);
    setIsCollapsed((prev) => !prev);
  };

  const handleTooltipShow = (label: string, element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    setTooltip({
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  };

  const handleTooltipHide = () => setTooltip(null);

  return (
    <>
      <div
        dir="ltr"
        className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-sidebar-bg px-4 text-white md:hidden"
      >
        <button
          type="button"
          onClick={() => setIsMobileOpen(true)}
          aria-label="فتح القائمة"
          aria-expanded={isMobileOpen}
          aria-controls="mobile-sidebar-drawer"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-sidebar-surface text-slate-200 transition-colors hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <SidebarBrand />
      </div>

      <aside
        id="desktop-sidebar"
        data-collapsed={isCollapsed ? "true" : "false"}
        aria-label="القائمة الجانبية"
        className={`group/sidebar sticky top-0 hidden h-screen shrink-0 border-r border-white/10 transition-[width] duration-200 ease-in-out md:flex md:flex-col ${
          isCollapsed ? "md:w-[76px]" : "md:w-64"
        }`}
      >
        <SidebarContent
          footer={footer}
          isCollapsed={isCollapsed}
          onToggleCollapse={toggleCollapse}
          onTooltipShow={handleTooltipShow}
          onTooltipHide={handleTooltipHide}
        />
      </aside>

      {isCollapsed && tooltip && (
        <div
          role="tooltip"
          dir="rtl"
          style={{ top: tooltip.top, left: tooltip.left }}
          className="pointer-events-none fixed z-50 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-sidebar-surface px-3 py-1.5 text-xs font-medium text-white shadow-lg md:block"
        >
          {tooltip.label}
        </div>
      )}

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="القائمة الجانبية"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            aria-hidden="true"
            onClick={closeMobileSidebar}
          />
          <aside
            id="mobile-sidebar-drawer"
            className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-white/10 shadow-2xl"
          >
            <SidebarContent
              footer={footer}
              onNavigate={closeMobileSidebar}
              onClose={closeMobileSidebar}
            />
          </aside>
        </div>
      )}
    </>
  );
}
