import type { Metadata } from "next";

import { MessagesInbox } from "@/components/admin/MessagesInbox";
import { getAdminMessages } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "Messages",
};

export default async function AdminMessagesPage() {
  const messages = await getAdminMessages();
  return <MessagesInbox initialMessages={messages} />;
}
