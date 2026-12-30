import type {
  AssignmentType,
  ChannelType,
  Conversation,
  ConversationStatus,
} from "../types/conversation";
import type { Customer, OrderStatus } from "../types/customer";
import type { ChannelFilter, ConversationFilter } from "../types/inbox";

export const AVATAR_TONE_CLASSES: Record<Customer["avatarTone"], string> = {
  primary: "bg-primary/12 text-primary border-primary/20",
  emerald: "bg-success/12 text-success border-success/20",
  sky: "bg-sky-500/12 text-sky-700 border-sky-500/20",
  amber: "bg-warning/18 text-[#B9770E] border-warning/30",
  rose: "bg-danger/12 text-danger border-danger/20",
};

export function getChannelLabel(channel: ChannelType): string {
  return channel === "whatsapp" ? "WhatsApp" : "ويدجت الموقع";
}

export function getStatusLabel(status: ConversationStatus): string {
  switch (status) {
    case "open":
      return "مفتوحة";
    case "pending":
      return "بانتظار الرد";
    case "resolved":
      return "مغلقة";
  }
}

export function getAssignmentLabel(
  assignmentType: AssignmentType,
  assigneeName: string | null,
  aiWaitingForHuman = false
): string {
  if (aiWaitingForHuman) return "بانتظار موظف";
  switch (assignmentType) {
    case "ai":
      return "يديرها الذكاء الاصطناعي";
    case "human":
      return assigneeName ? `مُسندة إلى ${assigneeName}` : "مُسندة إلى موظف";
    case "unassigned":
      return "غير معينة";
  }
}

export function getOrderStatusClasses(status: OrderStatus): string {
  switch (status) {
    case "shipped":
      return "bg-primary/10 text-primary";
    case "completed":
      return "bg-success/10 text-success";
    case "processing":
      return "bg-warning/15 text-[#B9770E]";
    case "cancelled":
      return "bg-danger/10 text-danger";
  }
}

export function matchesConversationFilter(
  conversation: Conversation,
  filter: ConversationFilter,
  currentAgentId: string
): boolean {
  switch (filter) {
    case "all":
      return true;
    case "mine":
      return (
        conversation.assignmentType === "human" &&
        conversation.assigneeId === currentAgentId
      );
    case "unassigned":
      return conversation.assignmentType === "unassigned";
    case "waiting_for_human":
      return conversation.aiStatus === "waiting_for_human";
    case "resolved":
      return conversation.status === "resolved";
  }
}

export function matchesChannelFilter(
  conversation: Conversation,
  channelFilter: ChannelFilter
): boolean {
  if (channelFilter === "all") return true;
  return conversation.channel === channelFilter;
}

export function formatTimeShort(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";

  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const period = hours >= 12 ? "م" : "ص";
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minutes} ${period}`;
}

export function formatConversationTimestamp(
  isoDate: string,
  referenceIsoDate: string
): string {
  const date = new Date(isoDate);
  const reference = new Date(referenceIsoDate);
  if (Number.isNaN(date.getTime()) || Number.isNaN(reference.getTime())) {
    return "";
  }

  const sameDay =
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate();

  if (sameDay) {
    return formatTimeShort(isoDate);
  }

  const yesterday = new Date(reference);
  yesterday.setDate(reference.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  if (isYesterday) {
    return "أمس";
  }

  return formatShortDate(isoDate);
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

export function formatDayHeading(
  isoDate: string,
  referenceIsoDate: string
): string {
  const date = new Date(isoDate);
  const reference = new Date(referenceIsoDate);
  if (Number.isNaN(date.getTime()) || Number.isNaN(reference.getTime())) {
    return "";
  }

  const sameDay =
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate();

  if (sameDay) return "اليوم";

  const yesterday = new Date(reference);
  yesterday.setDate(reference.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  if (isYesterday) return "أمس";

  return formatShortDate(isoDate);
}

export function formatCurrencyAmount(amount: number, currency: string): string {
  return `${amount.toLocaleString("en-US")} ${currency}`;
}
