import type { Metadata } from "next";
import { InboxLayout } from "@/features/inbox/components/InboxLayout";
import { inboxService } from "@/features/inbox/services/inbox.service";

export const metadata: Metadata = {
  title: "المحادثات",
};

export default function InboxPage() {
  const initialConversations = inboxService.getConversations();
  const initialCustomers = inboxService.getCustomers();
  const initialMessagesByConversation = inboxService.getMessagesMap();

  return (
    <InboxLayout
      initialConversations={initialConversations}
      initialCustomers={initialCustomers}
      initialMessagesByConversation={initialMessagesByConversation}
    />
  );
}
