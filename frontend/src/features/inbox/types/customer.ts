import type { ChannelType, ConversationStatus } from "./conversation";

export type OrderStatus = "shipped" | "completed" | "processing" | "cancelled";

export interface CustomerOrder {
  readonly id: string;
  readonly referenceCode: string;
  readonly date: string;
  readonly amount: number;
  readonly currency: string;
  readonly status: OrderStatus;
  readonly statusLabel: string;
}

export interface CustomerNote {
  readonly id: string;
  readonly customerId: string;
  readonly content: string;
  readonly authorName: string;
  readonly createdAt: string;
}

export interface PreviousConversationSummary {
  readonly id: string;
  readonly referenceCode: string;
  readonly summary: string;
  readonly status: ConversationStatus;
  readonly channel: ChannelType;
  readonly date: string;
}

export interface Customer {
  readonly id: string;
  readonly name: string;
  readonly initials: string;
  readonly avatarTone: "primary" | "emerald" | "sky" | "amber" | "rose";
  readonly email: string | null;
  readonly phone: string | null;
  readonly customerSince: string;
  readonly primaryChannel: ChannelType;
  readonly orders: readonly CustomerOrder[];
  readonly notes: readonly CustomerNote[];
  readonly previousConversations: readonly PreviousConversationSummary[];
}
