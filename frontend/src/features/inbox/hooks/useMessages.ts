"use client";

import { useState } from "react";
import { inboxService } from "../services/inbox.service";
import type { Message } from "../types/message";

export function useMessages(initialMessagesMap: Record<string, Message[]>) {
  const [messagesByConversation, setMessagesByConversation] =
    useState<Record<string, Message[]>>(initialMessagesMap);

  const appendMessage = (conversationId: string, message: Message) => {
    setMessagesByConversation((prev) => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] ?? []), message],
    }));
  };

  const sendReply = (params: {
    conversationId: string;
    content: string;
    attachmentName?: string | null;
  }): Message => {
    const message = inboxService.createOutgoingMessage(params);
    appendMessage(params.conversationId, message);
    return message;
  };

  const addInternalNote = (params: {
    conversationId: string;
    content: string;
  }): Message => {
    const note = inboxService.createInternalNote(params);
    appendMessage(params.conversationId, note);
    return note;
  };

  return {
    messagesByConversation,
    appendMessage,
    sendReply,
    addInternalNote,
  };
}
