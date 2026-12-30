import {
  CURRENT_AGENT,
  MOCK_CONVERSATIONS,
  MOCK_CUSTOMERS,
  MOCK_MESSAGES_BY_CONVERSATION,
} from "../data/inbox.mock";
import type {
  AssignmentType,
  Conversation,
  ConversationStatus,
} from "../types/conversation";
import type { Customer, CustomerNote } from "../types/customer";
import type { Message } from "../types/message";

/**
 * Mock service layer for the Unified Inbox.
 * All methods operate on in-memory frontend structures only and perform zero network calls.
 * Replace each method's implementation with real API requests when the backend is ready.
 */

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const inboxService = {
  getCurrentAgent() {
    return CURRENT_AGENT;
  },

  getConversations(): Conversation[] {
    return MOCK_CONVERSATIONS.map((conversation) => ({ ...conversation }));
  },

  getConversationById(
    conversations: readonly Conversation[],
    conversationId: string
  ): Conversation | null {
    return (
      conversations.find((conversation) => conversation.id === conversationId) ??
      null
    );
  },

  getCustomers(): Record<string, Customer> {
    return { ...MOCK_CUSTOMERS };
  },

  getMessagesMap(): Record<string, Message[]> {
    return Object.fromEntries(
      Object.entries(MOCK_MESSAGES_BY_CONVERSATION).map(([id, messages]) => [
        id,
        messages.map((message) => ({ ...message })),
      ])
    );
  },

  createOutgoingMessage(params: {
    conversationId: string;
    content: string;
    attachmentName?: string | null;
  }): Message {
    return {
      id: createId("msg"),
      conversationId: params.conversationId,
      senderType: "human",
      senderId: CURRENT_AGENT.id,
      senderName: CURRENT_AGENT.name,
      content: params.content,
      isInternal: false,
      createdAt: new Date().toISOString(),
      attachmentName: params.attachmentName ?? null,
    };
  },

  createInternalNote(params: {
    conversationId: string;
    content: string;
  }): Message {
    return {
      id: createId("note-msg"),
      conversationId: params.conversationId,
      senderType: "human",
      senderId: CURRENT_AGENT.id,
      senderName: CURRENT_AGENT.name,
      content: params.content,
      isInternal: true,
      createdAt: new Date().toISOString(),
    };
  },

  createSystemEvent(conversationId: string, content: string): Message {
    return {
      id: createId("sys"),
      conversationId,
      senderType: "system",
      senderId: null,
      senderName: "النظام",
      content,
      isInternal: false,
      createdAt: new Date().toISOString(),
    };
  },

  createCustomerNote(params: {
    customerId: string;
    content: string;
  }): CustomerNote {
    return {
      id: createId("cust-note"),
      customerId: params.customerId,
      content: params.content,
      authorName: CURRENT_AGENT.name,
      createdAt: new Date().toISOString(),
    };
  },

  applyAssignmentUpdate(
    conversation: Conversation,
    assignmentType: AssignmentType
  ): { conversation: Conversation; eventMessage: Message } {
    const isHuman = assignmentType === "human";
    const isAI = assignmentType === "ai";

    const updatedConversation: Conversation = {
      ...conversation,
      assignmentType,
      assigneeId: isHuman ? CURRENT_AGENT.id : null,
      assigneeName: isHuman
        ? CURRENT_AGENT.name
        : isAI
          ? "الذكاء الاصطناعي"
          : null,
      aiStatus: isAI ? "completed" : "idle",
      status: conversation.status === "pending" && isHuman ? "open" : conversation.status,
      unreadCount: 0,
    };

    const eventText = isHuman
      ? `استلم ${CURRENT_AGENT.name} المحادثة وتوقف الرد التلقائي للذكاء الاصطناعي`
      : isAI
        ? `تمت إعادة المحادثة إلى الذكاء الاصطناعي بواسطة ${CURRENT_AGENT.name}`
        : `أُلغي تعيين المحادثة`;

    return {
      conversation: updatedConversation,
      eventMessage: inboxService.createSystemEvent(conversation.id, eventText),
    };
  },

  applyStatusUpdate(
    conversation: Conversation,
    status: ConversationStatus
  ): { conversation: Conversation; eventMessage: Message } {
    const updatedConversation: Conversation = {
      ...conversation,
      status,
      aiStatus:
        status === "resolved" ? "completed" : conversation.aiStatus,
      unreadCount: status === "resolved" ? 0 : conversation.unreadCount,
    };

    const eventText =
      status === "resolved"
        ? `أغلق ${CURRENT_AGENT.name} المحادثة — تم الحل`
        : status === "open"
          ? `أعاد ${CURRENT_AGENT.name} فتح المحادثة`
          : `تم تحديث حالة المحادثة إلى بانتظار الرد`;

    return {
      conversation: updatedConversation,
      eventMessage: inboxService.createSystemEvent(conversation.id, eventText),
    };
  },

  getSuggestedReply(conversation: Conversation, customer: Customer | null): string {
    if (conversation.suggestedReply) {
      return conversation.suggestedReply;
    }
    const name = customer?.name ? ` ${customer.name}` : "";
    return `مرحباً${name}! شكراً لتواصلك مع متجر الأزياء. سأراجع طلبك الآن وأعود إليك بالتفاصيل.`;
  },
};
