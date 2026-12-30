export type ConversationStatus = "open" | "pending" | "resolved";

export type AssignmentType = "ai" | "human" | "unassigned";

export type ChannelType = "widget" | "whatsapp";

export type AIExecutionStatus =
  | "idle"
  | "running"
  | "completed"
  | "failed"
  | "waiting_for_human";

export interface Conversation {
  readonly id: string;
  readonly referenceCode: string;
  readonly customerId: string;
  readonly channel: ChannelType;
  readonly status: ConversationStatus;
  readonly assignmentType: AssignmentType;
  readonly assigneeId: string | null;
  readonly assigneeName: string | null;
  readonly aiStatus: AIExecutionStatus;
  readonly lastMessagePreview: string;
  readonly lastMessageAt: string;
  readonly unreadCount: number;
  readonly suggestedReply?: string;
}
