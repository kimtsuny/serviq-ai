"use client";

import { useMemo, useState } from "react";
import { MOCK_REFERENCE_DATE } from "../data/inbox.mock";
import { inboxService } from "../services/inbox.service";
import type { Conversation } from "../types/conversation";
import type { Customer } from "../types/customer";
import type { AISuggestionState, ComposerMode } from "../types/inbox";
import type { Message } from "../types/message";
import { useConversations } from "./useConversations";
import { useMessages } from "./useMessages";

interface UseInboxInitialData {
  conversations: Conversation[];
  customers: Record<string, Customer>;
  messagesByConversation: Record<string, Message[]>;
}

export function useInbox(initialData?: UseInboxInitialData) {
  const currentAgent = inboxService.getCurrentAgent();

  const [customers, setCustomers] = useState<Record<string, Customer>>(
    () => initialData?.customers ?? inboxService.getCustomers()
  );

  const {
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
  } = useConversations({
    initialConversations:
      initialData?.conversations ?? inboxService.getConversations(),
    customers,
    currentAgentId: currentAgent.id,
  });

  const { messagesByConversation, appendMessage, sendReply, addInternalNote } =
    useMessages(
      initialData?.messagesByConversation ?? inboxService.getMessagesMap()
    );

  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(conversations[0]?.id ?? null);
  const [isCustomerPanelOpen, setIsCustomerPanelOpen] = useState(true);
  const [isMobileCustomerDrawerOpen, setIsMobileCustomerDrawerOpen] =
    useState(false);
  const [isMobileThreadOpen, setIsMobileThreadOpen] = useState(false);
  const [composerMode, setComposerMode] = useState<ComposerMode>("reply");
  const [aiSuggestion, setAiSuggestion] = useState<AISuggestionState | null>(
    null
  );

  const selectedConversation = useMemo(
    () =>
      selectedConversationId
        ? (conversations.find((item) => item.id === selectedConversationId) ??
          null)
        : null,
    [conversations, selectedConversationId]
  );

  const selectedCustomer = useMemo(
    () =>
      selectedConversation
        ? (customers[selectedConversation.customerId] ?? null)
        : null,
    [customers, selectedConversation]
  );

  const selectedMessages = useMemo(
    () =>
      selectedConversation
        ? (messagesByConversation[selectedConversation.id] ?? [])
        : [],
    [messagesByConversation, selectedConversation]
  );

  const activeSuggestion =
    aiSuggestion &&
    selectedConversation &&
    aiSuggestion.conversationId === selectedConversation.id
      ? aiSuggestion.content
      : null;

  const selectConversation = (conversationId: string) => {
    setSelectedConversationId(conversationId);
    setIsMobileThreadOpen(true);
    setComposerMode("reply");
    setAiSuggestion(null);
    markAsRead(conversationId);
  };

  const handleSendComposer = (content: string, attachmentName?: string | null) => {
    if (!selectedConversation) return;
    const trimmed = content.trim();
    if (!trimmed && !attachmentName) return;

    if (composerMode === "internal_note") {
      addInternalNote({
        conversationId: selectedConversation.id,
        content: trimmed,
      });
      return;
    }

    const message = sendReply({
      conversationId: selectedConversation.id,
      content: trimmed || `مرفق: ${attachmentName}`,
      attachmentName,
    });

    updateLastMessage(
      selectedConversation.id,
      trimmed || `مرفق: ${attachmentName}`,
      message.createdAt
    );

    if (selectedConversation.assignmentType !== "human") {
      const eventMessage = updateAssignment(selectedConversation.id, "human");
      if (eventMessage) {
        appendMessage(selectedConversation.id, eventMessage);
      }
    }

    setAiSuggestion(null);
  };

  const handleTakeOver = () => {
    if (!selectedConversation) return;
    const eventMessage = updateAssignment(selectedConversation.id, "human");
    if (eventMessage) {
      appendMessage(selectedConversation.id, eventMessage);
    }
  };

  const handleResumeAI = () => {
    if (!selectedConversation) return;
    const eventMessage = updateAssignment(selectedConversation.id, "ai");
    if (eventMessage) {
      appendMessage(selectedConversation.id, eventMessage);
    }
  };

  const handleResolve = () => {
    if (!selectedConversation) return;
    const eventMessage = updateStatus(selectedConversation.id, "resolved");
    if (eventMessage) {
      appendMessage(selectedConversation.id, eventMessage);
    }
    setAiSuggestion(null);
  };

  const handleReopen = () => {
    if (!selectedConversation) return;
    const eventMessage = updateStatus(selectedConversation.id, "open");
    if (eventMessage) {
      appendMessage(selectedConversation.id, eventMessage);
    }
  };

  const handleMarkUnread = () => {
    if (!selectedConversation) return;
    markAsUnread(selectedConversation.id);
  };

  const handleAddCustomerNote = (content: string) => {
    if (!selectedCustomer) return;
    const trimmed = content.trim();
    if (!trimmed) return;

    const note = inboxService.createCustomerNote({
      customerId: selectedCustomer.id,
      content: trimmed,
    });

    setCustomers((prev) => {
      const existing = prev[selectedCustomer.id];
      if (!existing) return prev;
      return {
        ...prev,
        [selectedCustomer.id]: {
          ...existing,
          notes: [note, ...existing.notes],
        },
      };
    });
  };

  const handleRequestAISuggestion = () => {
    if (!selectedConversation) return;
    const suggested = inboxService.getSuggestedReply(
      selectedConversation,
      selectedCustomer
    );
    setAiSuggestion({
      conversationId: selectedConversation.id,
      content: suggested,
    });
    setComposerMode("reply");
  };

  const handleClearAISuggestion = () => setAiSuggestion(null);

  const handleToggleCustomerPanel = () => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1279px)").matches
    ) {
      setIsMobileCustomerDrawerOpen((prev) => !prev);
      return;
    }
    setIsCustomerPanelOpen((prev) => !prev);
  };

  return {
    referenceDate: MOCK_REFERENCE_DATE,
    currentAgent,
    customers,
    conversations,
    filteredConversations,
    selectedConversation,
    selectedCustomer,
    selectedMessages,
    selectedConversationId,
    activeFilter,
    setActiveFilter,
    channelFilter,
    setChannelFilter,
    searchQuery,
    setSearchQuery,
    filterCounts,
    isCustomerPanelOpen,
    setIsCustomerPanelOpen,
    isMobileCustomerDrawerOpen,
    setIsMobileCustomerDrawerOpen,
    isMobileThreadOpen,
    setIsMobileThreadOpen,
    composerMode,
    setComposerMode,
    activeSuggestion,
    selectConversation,
    handleSendComposer,
    handleTakeOver,
    handleResumeAI,
    handleResolve,
    handleReopen,
    handleMarkUnread,
    handleAddCustomerNote,
    handleRequestAISuggestion,
    handleClearAISuggestion,
    handleToggleCustomerPanel,
  };
}
