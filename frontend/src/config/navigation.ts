export type NavIconName =
  | "home"
  | "inbox"
  | "tickets"
  | "customers"
  | "orders"
  | "knowledge-base"
  | "ai-agent"
  | "team"
  | "settings";

export interface NavItem {
  readonly label: string;
  readonly href: string;
  readonly icon: NavIconName;
}

export const DASHBOARD_NAV_ITEMS: readonly NavItem[] = [
  { label: "الرئيسية", href: "/dashboard", icon: "home" },
  { label: "المحادثات", href: "/inbox", icon: "inbox" },
  { label: "التذاكر", href: "/tickets", icon: "tickets" },
  { label: "العملاء", href: "/customers", icon: "customers" },
  { label: "الطلبات", href: "/orders", icon: "orders" },
  { label: "قاعدة المعرفة", href: "/knowledge-base", icon: "knowledge-base" },
  { label: "وكيل الذكاء الاصطناعي", href: "/ai-agent", icon: "ai-agent" },
  { label: "الفريق", href: "/team", icon: "team" },
  { label: "الإعدادات", href: "/settings", icon: "settings" },
] as const;
