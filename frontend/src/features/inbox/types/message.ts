export type MessageSenderType = "customer" | "ai" | "human" | "system";

export interface MessageActionLink {
  readonly label: string;
  readonly url: string;
}

export interface Message {
  readonly id: string;
  readonly conversationId: string;
  readonly senderType: MessageSenderType;
  readonly senderId: string | null;
  readonly senderName: string;
  readonly content: string;
  readonly isInternal: boolean;
  readonly createdAt: string;
  readonly attachmentName?: string | null;
  readonly actionLink?: MessageActionLink | null;
}
