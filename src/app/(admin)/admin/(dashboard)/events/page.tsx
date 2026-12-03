import type { Metadata } from "next";

import { EventsManager } from "@/components/admin/EventsManager";
import { getAdminEvents } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "Events",
};

export default async function AdminEventsPage() {
  const events = await getAdminEvents();
  return <EventsManager initialEvents={events} />;
}
