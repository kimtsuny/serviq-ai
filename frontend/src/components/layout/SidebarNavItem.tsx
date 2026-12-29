"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bot,
  ClipboardList,
  Home,
  MessageSquareText,
  Settings,
  Ticket,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { NavIconName, NavItem } from "@/config/navigation";

export const NAV_ICON_MAP: Record<NavIconName, LucideIcon> = {
  home: Home,
  inbox: MessageSquareText,
  tickets: Ticket,
  customers: UserRound,
  orders: ClipboardList,
  "knowledge-base": BookOpen,
  "ai-agent": Bot,
  team: Users,
  settings: Settings,
};

interface SidebarNavItemProps {
  item: NavItem;
  isCollapsed?: boolean;
  onNavigate?: () => void;
  onTooltipShow?: (label: string, element: HTMLElement) => void;
  onTooltipHide?: () => void;
}

export function SidebarNavItem({
  item,
  isCollapsed = false,
  onNavigate,
  onTooltipShow,
  onTooltipHide,
}: SidebarNavItemProps) {
  const pathname = usePathname();
  const isActive =
    pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = NAV_ICON_MAP[item.icon];

  return (
    <li>
      <Link
        href={item.href}
        dir="ltr"
        onClick={onNavigate}
        onMouseEnter={(event) => {
          if (isCollapsed) onTooltipShow?.(item.label, event.currentTarget);
        }}
        onMouseLeave={() => {
          if (isCollapsed) onTooltipHide?.();
        }}
        onFocus={(event) => {
          if (isCollapsed) onTooltipShow?.(item.label, event.currentTarget);
        }}
        onBlur={() => {
          if (isCollapsed) onTooltipHide?.();
        }}
        aria-current={isActive ? "page" : undefined}
        aria-label={isCollapsed ? item.label : undefined}
        className={`group relative flex items-center rounded-xl border text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar-bg ${
          isCollapsed
            ? "mx-auto h-10 w-full justify-center px-0"
            : "justify-start gap-3 px-3.5 py-2.5"
        } ${
          isActive
            ? "border-primary/25 bg-gradient-to-r from-primary/25 to-primary/10 text-white"
            : "border-transparent text-slate-300 hover:bg-sidebar-surface hover:text-white"
        }`}
      >
        {isActive && (
          <span
            className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-primary"
            aria-hidden="true"
          />
        )}
        <Icon
          className={`h-[18px] w-[18px] shrink-0 transition-colors duration-150 ${
            isActive
              ? "text-white"
              : "text-slate-400 group-hover:text-white"
          }`}
          strokeWidth={isActive ? 2 : 1.75}
          aria-hidden="true"
        />
        <span
          dir="rtl"
          className={isCollapsed ? "sr-only" : "truncate text-left"}
        >
          {item.label}
        </span>
      </Link>
    </li>
  );
}
