export const sectionLinks = [
  { key: "work", href: "#work" },
  { key: "about", href: "#about" },
  { key: "credentials", href: "#credentials" },
  { key: "contact", href: "#contact" },
] as const;

export type SectionLink = (typeof sectionLinks)[number];
