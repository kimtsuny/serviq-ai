import type {
  AIPerformanceData,
  ConversationActivityPoint,
  DashboardStatItem,
  DateRangeOption,
  QuickActionItem,
  RecentConversationItem,
} from "../types/dashboard";

/**
 * Development mock data for the Serviq AI Dashboard Overview.
 * Replace these constants with real API responses when backend endpoints are connected.
 */

export const DATE_RANGE_OPTIONS: readonly DateRangeOption[] = [
  { value: "today", label: "اليوم" },
  { value: "7d", label: "آخر 7 أيام" },
  { value: "30d", label: "آخر 30 يوماً" },
  { value: "month", label: "هذا الشهر" },
] as const;

export const DASHBOARD_STATS: readonly DashboardStatItem[] = [
  {
    id: "total-conversations",
    title: "إجمالي المحادثات",
    value: 128,
    change: "+12%",
    trend: "up",
    trendSentiment: "positive",
    icon: "messages",
    tone: "primary",
  },
  {
    id: "ai-resolved",
    title: "تم حلها بالذكاء الاصطناعي",
    value: 86,
    change: "+18%",
    trend: "up",
    trendSentiment: "positive",
    icon: "bot",
    tone: "success",
  },
  {
    id: "pending-reply",
    title: "بانتظار الرد",
    value: 12,
    change: "-25%",
    trend: "down",
    trendSentiment: "negative",
    icon: "clock",
    tone: "warning",
  },
  {
    id: "open-tickets",
    title: "التذاكر المفتوحة",
    value: 9,
    change: "+0%",
    trend: "up",
    trendSentiment: "positive",
    icon: "ticket",
    tone: "primary",
  },
] as const;

export const CONVERSATIONS_ACTIVITY_DATA: readonly ConversationActivityPoint[] = [
  { day: "السبت", conversations: 10 },
  { day: "الأحد", conversations: 17 },
  { day: "الاثنين", conversations: 11 },
  { day: "الثلاثاء", conversations: 21 },
  { day: "الأربعاء", conversations: 18 },
  { day: "الخميس", conversations: 30 },
  { day: "الجمعة", conversations: 20 },
] as const;

export const AI_PERFORMANCE_DATA: AIPerformanceData = {
  resolvedRate: 67,
  segments: [
    {
      id: "auto-resolved",
      label: "تم حلها تلقائياً",
      value: 86,
      color: "#6845ED",
    },
    {
      id: "handoff",
      label: "حُولت إلى موظف",
      value: 32,
      color: "#B9C0D4",
    },
    {
      id: "unresolved",
      label: "لم تُحل",
      value: 10,
      color: "#E5E8F1",
    },
  ],
};

export const RECENT_CONVERSATIONS: readonly RecentConversationItem[] = [
  {
    id: "conv-1",
    customerName: "أحمد علي",
    relativeTime: "منذ 5 دقائق",
    lastMessage: "متى يصل طلبي؟",
    status: "resolved",
    statusLabel: "تم الحل",
    assigneeName: "الذكاء الاصطناعي",
    assigneeType: "ai",
  },
  {
    id: "conv-2",
    customerName: "نور حسين",
    relativeTime: "منذ 12 دقيقة",
    lastMessage: "أريد استبدال المنتج.",
    status: "in-progress",
    statusLabel: "قيد المعالجة",
    assigneeName: "سارة",
    assigneeType: "human",
  },
  {
    id: "conv-3",
    customerName: "علي كاظم",
    relativeTime: "منذ 18 دقيقة",
    lastMessage: "هل المنتج متوفر بالمقاس M؟",
    status: "resolved",
    statusLabel: "تم الحل",
    assigneeName: "الذكاء الاصطناعي",
    assigneeType: "ai",
  },
] as const;

// Target routes are not implemented yet, so actions remain explicitly disabled until ready.
export const QUICK_ACTIONS: readonly QuickActionItem[] = [
  {
    id: "add-knowledge",
    label: "إضافة معرفة للذكاء الاصطناعي",
    icon: "plus",
    href: "/knowledge-base",
    isAvailable: false,
  },
  {
    id: "invite-member",
    label: "دعوة عضو للفريق",
    icon: "user-plus",
    href: "/team",
    isAvailable: false,
  },
  {
    id: "widget-code",
    label: "الحصول على كود المحادثة (Widget)",
    icon: "code",
    href: "/settings",
    isAvailable: false,
  },
  {
    id: "store-settings",
    label: "إعدادات المتجر",
    icon: "settings",
    href: "/settings",
    isAvailable: false,
  },
] as const;
