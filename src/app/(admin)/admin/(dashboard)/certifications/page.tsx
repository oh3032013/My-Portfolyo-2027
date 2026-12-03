import type { Metadata } from "next";

import { CertificationsManager } from "@/components/admin/CertificationsManager";
import { getAdminCertifications } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "Certifications",
};

export default async function AdminCertificationsPage() {
  const certifications = await getAdminCertifications();
  return <CertificationsManager initialCertifications={certifications} />;
}
