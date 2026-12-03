import "server-only";

import { randomUUID } from "node:crypto";

import {
  certifications as seedCertifications,
  events as seedEvents,
} from "@/data/credentials";
import { projects as seedProjects } from "@/data/projects";
import { siteSettings as seedSettings } from "@/data/site";
import { hydrateSiteSettings } from "@/lib/default-site-content";
import type {
  AdminCertification,
  AdminEvent,
  AdminMessage,
  AdminProject,
  AdminSettings,
} from "@/lib/admin-types";
import type {
  Certification,
  PortfolioEvent,
  Project,
  SiteSettings,
} from "@/types";

type LocalCmsState = {
  projects: AdminProject[];
  certifications: AdminCertification[];
  events: AdminEvent[];
  settings: AdminSettings;
  messages: AdminMessage[];
};

const globalForCms = globalThis as typeof globalThis & {
  __yaLocalCms?: LocalCmsState;
};

function initStore(): LocalCmsState {
  if (globalForCms.__yaLocalCms) return globalForCms.__yaLocalCms;

  const projects: AdminProject[] = seedProjects.map((project, index) => ({
    id: project.id,
    slug: project.slug,
    category: project.category,
    featured: project.featured,
    sortOrder: project.order ?? index + 1,
    year: project.year,
    techStack: [...project.techStack],
    thumbnailUrl: project.thumbnailUrl ?? null,
    videoUrl: project.videoUrl ?? null,
    liveUrl: project.liveUrl ?? null,
    repoUrl: project.repoUrl ?? null,
    published: true,
    art: { ...project.art },
    translations: structuredClone(project.translations),
  }));

  const certifications: AdminCertification[] = seedCertifications.map(
    (cert, index) => ({
      id: cert.id,
      issuer: cert.issuer,
      issueDate:
        cert.issueDate.length === 7 ? `${cert.issueDate}-01` : cert.issueDate,
      credentialUrl: cert.credentialUrl ?? null,
      imageUrl: cert.imageUrl ?? null,
      isSelected: cert.isSelected,
      sortOrder: index + 1,
      translations: structuredClone(cert.translations),
    }),
  );

  const events: AdminEvent[] = seedEvents.map((ev) => ({
    id: ev.id,
    eventDate: ev.eventDate.length === 7 ? `${ev.eventDate}-01` : ev.eventDate,
    role: ev.role,
    linkUrl: ev.linkUrl ?? null,
    location: ev.location,
    translations: structuredClone(ev.translations),
  }));

  const settings: AdminSettings = hydrateSiteSettings(seedSettings);

  globalForCms.__yaLocalCms = {
    projects,
    certifications,
    events,
    settings,
    messages: [],
  };

  return globalForCms.__yaLocalCms;
}

export function listLocalAdminProjects(): AdminProject[] {
  return [...initStore().projects].sort(
    (a, b) => a.sortOrder - b.sortOrder || b.year - a.year,
  );
}

export function listLocalPublicProjects(): Project[] {
  return listLocalAdminProjects()
    .filter((p) => p.published)
    .map((p) => ({
      id: p.id ?? p.slug,
      slug: p.slug,
      category: p.category,
      featured: p.featured,
      order: p.sortOrder,
      year: p.year,
      techStack: p.techStack,
      thumbnailUrl: p.thumbnailUrl,
      videoUrl: p.videoUrl,
      liveUrl: p.liveUrl,
      repoUrl: p.repoUrl,
      translations: p.translations,
      art: p.art,
    }));
}

export function saveLocalProject(input: AdminProject): {
  ok: true;
  id: string;
} | { ok: false; error: string } {
  const store = initStore();
  const duplicate = store.projects.find(
    (p) => p.slug === input.slug && p.id !== input.id,
  );
  if (duplicate) {
    return { ok: false, error: "That slug is already used by another project." };
  }

  const id = input.id ?? `prj_${randomUUID().slice(0, 8)}`;
  const saved: AdminProject = { ...input, id };
  const idx = store.projects.findIndex((p) => p.id === id);

  if (idx >= 0) {
    store.projects[idx] = saved;
  } else {
    store.projects.push(saved);
  }

  return { ok: true, id };
}

export function deleteLocalProject(id: string) {
  const store = initStore();
  store.projects = store.projects.filter((p) => p.id !== id);
}

export function listLocalAdminCertifications(): AdminCertification[] {
  return [...initStore().certifications].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
}

export function listLocalPublicCertifications(): Certification[] {
  return listLocalAdminCertifications().map((c) => ({
    id: c.id ?? c.issuer,
    issuer: c.issuer,
    issueDate: c.issueDate,
    credentialUrl: c.credentialUrl,
    imageUrl: c.imageUrl,
    isSelected: c.isSelected,
    translations: c.translations,
  }));
}

export function saveLocalCertification(input: AdminCertification): string {
  const store = initStore();
  const id = input.id ?? `cert_${randomUUID().slice(0, 8)}`;
  const saved: AdminCertification = { ...input, id };
  const idx = store.certifications.findIndex((c) => c.id === id);

  if (idx >= 0) {
    store.certifications[idx] = saved;
  } else {
    store.certifications.push(saved);
  }

  return id;
}

export function deleteLocalCertification(id: string) {
  const store = initStore();
  store.certifications = store.certifications.filter((c) => c.id !== id);
}

export function listLocalAdminEvents(): AdminEvent[] {
  return [...initStore().events].sort((a, b) =>
    b.eventDate.localeCompare(a.eventDate),
  );
}

export function listLocalPublicEvents(): PortfolioEvent[] {
  return listLocalAdminEvents().map((e) => ({
    id: e.id ?? e.eventDate,
    eventDate: e.eventDate,
    role: e.role,
    linkUrl: e.linkUrl,
    location: e.location,
    translations: e.translations,
  }));
}

export function saveLocalEvent(input: AdminEvent): string {
  const store = initStore();
  const id = input.id ?? `evt_${randomUUID().slice(0, 8)}`;
  const saved: AdminEvent = { ...input, id };
  const idx = store.events.findIndex((e) => e.id === id);

  if (idx >= 0) {
    store.events[idx] = saved;
  } else {
    store.events.push(saved);
  }

  return id;
}

export function deleteLocalEvent(id: string) {
  const store = initStore();
  store.events = store.events.filter((e) => e.id !== id);
}

export function getLocalAdminSettings(): AdminSettings {
  return initStore().settings;
}

export function getLocalPublicSettings(): SiteSettings {
  return initStore().settings;
}

export function saveLocalSettings(input: AdminSettings) {
  initStore().settings = hydrateSiteSettings(structuredClone(input));
}

export function listLocalMessages(): AdminMessage[] {
  return [...initStore().messages].sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  );
}

export function updateLocalMessageStatus(
  id: string,
  status: AdminMessage["status"],
) {
  const store = initStore();
  const msg = store.messages.find((m) => m.id === id);
  if (msg) msg.status = status;
}
