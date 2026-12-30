import type { ChannelType } from "./conversation";

export type ConversationFilter =
  | "all"
  | "mine"
  | "unassigned"
  | "waiting_for_human"
  | "resolved";

export type ChannelFilter = "all" | ChannelType;

export type ComposerMode = "reply" | "internal_note";

export interface AgentUser {
  readonly id: string;
  readonly name: string;
  readonly role: string;
}

export interface FilterTabDefinition {
  readonly value: ConversationFilter;
  readonly label: string;
}

export interface AISuggestionState {
  readonly conversationId: string;
  readonly content: string;
}
