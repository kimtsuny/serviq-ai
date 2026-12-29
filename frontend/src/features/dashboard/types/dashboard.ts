export type DateRangeValue = "today" | "7d" | "30d" | "month";

export interface DateRangeOption {
  readonly value: DateRangeValue;
  readonly label: string;
}

export type StatTone = "primary" | "success" | "warning";

export type StatIconName = "messages" | "bot" | "clock" | "ticket";

export type StatTrendDirection = "up" | "down";

export interface DashboardStatItem {
  readonly id: string;
  readonly title: string;
  readonly value: number;
  readonly change: string;
  readonly trend: StatTrendDirection;
  readonly trendSentiment: "positive" | "negative" | "neutral";
  readonly icon: StatIconName;
  readonly tone: StatTone;
}

export interface ConversationActivityPoint {
  readonly day: string;
  readonly conversations: number;
}

export interface AIPerformanceSegment {
  readonly id: "auto-resolved" | "handoff" | "unresolved";
  readonly label: string;
  readonly value: number;
  readonly color: string;
}

export interface AIPerformanceData {
  readonly resolvedRate: number;
  readonly segments: readonly AIPerformanceSegment[];
}

export type ConversationStatus = "resolved" | "in-progress";

export type ConversationAssigneeType = "ai" | "human";

export interface RecentConversationItem {
  readonly id: string;
  readonly customerName: string;
  readonly relativeTime: string;
  readonly lastMessage: string;
  readonly status: ConversationStatus;
  readonly statusLabel: string;
  readonly assigneeName: string;
  readonly assigneeType: ConversationAssigneeType;
}

export type QuickActionIconName = "plus" | "user-plus" | "code" | "settings";

export interface QuickActionItem {
  readonly id: string;
  readonly label: string;
  readonly icon: QuickActionIconName;
  readonly href?: string;
  readonly isAvailable: boolean;
}
