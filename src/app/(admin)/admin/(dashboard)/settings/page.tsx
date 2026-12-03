import type { Metadata } from "next";

import { SettingsEditor } from "@/components/admin/SettingsEditor";
import { getAdminSettings } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function AdminSettingsPage() {
  const settings = await getAdminSettings();
  return <SettingsEditor initialSettings={settings} />;
}
