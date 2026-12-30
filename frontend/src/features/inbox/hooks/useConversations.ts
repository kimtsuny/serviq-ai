"use client";

import { useMemo, useState } from "react";
import { inboxService } from "../services/inbox.service";
import type {
  AssignmentType,
  Conversation,
  ConversationStatus,
} from "../types/conversation";
import type { Customer } from "../types/customer";
import type { ChannelFilter, ConversationFilter } from "../types/inbox";
import {
  matchesChannelFilter,
  matchesConversationFilter,
} from "../utils/conversation.utils";

interface UseConversationsOptions {
  initialConversations: Conversation[];
  customers: Record<string, Customer>;
  currentAgentId: string;
}

export function useConversations({
  initialConversations,
  customers,
  currentAgentId,
}: UseConversationsOptions) {
  const [conversations, setConversations] =
    useState<Conversation[]>(initialConversations);
  const [activeFilter, setActiveFilter] = useState<ConversationFilter>("all");
  const [channelFilter, setChannelFilter] = useState<ChannelFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filterCounts = useMemo(() => {
    const counts: Record<ConversationFilter, number> = {
      all: conversations.length,
      mine: 0,
      unassigned: 0,
      waiting_for_human: 0,
      resolved: 0,
    };

    for (const conversation of conversations) {
      if (matchesConversationFilter(conversation, "mine", currentAgentId)) {
        counts.mine += 1;
      }
      if (
        matchesConversationFilter(conversation, "unassigned", currentAgentId)
      ) {
        counts.unassigned += 1;
      }
      if (
        matchesConversationFilter(
          conversation,
          "waiting_for_human",
          currentAgentId
        )
      ) {
        counts.waiting_for_human += 1;
      }
      if (matchesConversationFilter(conversation, "resolved", currentAgentId)) {
        counts.resolved += 1;
      }
    }

    return counts;
  }, [conversations, currentAgentId]);

  const filteredConversations = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return [...conversations]
      .filter((conversation) =>
        matchesConversationFilter(conversation, activeFilter, currentAgentId)
      )
      .filter((conversation) =>
        matchesChannelFilter(conversation, channelFilter)
      )
      .filter((conversation) => {
        if (!normalizedQuery) return true;
        const customer = customers[conversation.customerId];
        const customerName = customer?.name.toLowerCase() ?? "";
        const preview = conversation.lastMessagePreview.toLowerCase();
        const reference = conversation.referenceCode.toLowerCase();
        return (
          customerName.includes(normalizedQuery) ||
          preview.includes(normalizedQuery) ||
          reference.includes(normalizedQuery)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.lastMessageAt).getTime() -
          new Date(a.lastMessageAt).getTime()
      );
  }, [
    conversations,
    activeFilter,
    channelFilter,
    searchQuery,
    customers,
    currentAgentId,
  ]);

  const markAsRead = (conversationId: string) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId && conversation.unreadCount > 0
          ? { ...conversation, unreadCount: 0 }
          : conversation
      )
    );
  };

  const markAsUnread = (conversationId: string) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              unreadCount: Math.max(1, conversation.unreadCount),
            }
          : conversation
      )
    );
  };

  const updateLastMessage = (
    conversationId: string,
    preview: string,
    timestamp: string
  ) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              lastMessagePreview: preview,
              lastMessageAt: timestamp,
            }
          : conversation
      )
    );
  };

  const updateAssignment = (
    conversationId: string,
    assignmentType: AssignmentType
  ) => {
    const target = inboxService.getConversationById(
      conversations,
      conversationId
    );
    if (!target) return null;

    const { conversation: updated, eventMessage } =
      inboxService.applyAssignmentUpdate(target, assignmentType);

    setConversations((prev) =>
      prev.map((item) => (item.id === conversationId ? updated : item))
    );

    return eventMessage;
  };

  const updateStatus = (
    conversationId: string,
    status: ConversationStatus
  ) => {
    const target = inboxService.getConversationById(
      conversations,
      conversationId
    );
    if (!target) return null;

    const { conversation: updated, eventMessage } =
      inboxService.applyStatusUpdate(target, status);

    setConversations((prev) =>
      prev.map((item) => (item.id === conversationId ? updated : item))
    );

    return eventMessage;
  };

  return {
    conversations,
    filteredConversations,
    activeFilter,
    setActiveFilter,
    channelFilter,
    setChannelFilter,
    searchQuery,
    setSearchQuery,
    filterCounts,
    markAsRead,
    markAsUnread,
    updateLastMessage,
    updateAssignment,
    updateStatus,
  };
}
