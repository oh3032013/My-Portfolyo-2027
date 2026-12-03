import type { Metadata } from "next";

import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { getAdminProjects } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "Projects",
};

export default async function AdminProjectsPage() {
  const projects = await getAdminProjects();
  return <ProjectsManager initialProjects={projects} />;
}
