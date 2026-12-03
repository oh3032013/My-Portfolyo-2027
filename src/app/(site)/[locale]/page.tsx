import { setRequestLocale } from "next-intl/server";

import { About } from "@/components/sections/About";
import { ArchiveSection } from "@/components/sections/ArchiveSection";
import { Contact } from "@/components/sections/Contact";
import { Credentials } from "@/components/sections/Credentials";
import { FeaturedWork } from "@/components/sections/FeaturedWork";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";
import { getSiteSettings } from "@/lib/content";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const settings = await getSiteSettings();
  const visibility = settings.brand.visibility;

  return (
    <>
      <Hero />
      {visibility.marquee ? <Marquee /> : null}
      {visibility.featuredWork ? <FeaturedWork /> : null}
      {visibility.archive ? <ArchiveSection /> : null}
      {visibility.about ? <About /> : null}
      {visibility.credentials ? <Credentials /> : null}
      {visibility.contact ? <Contact /> : null}
    </>
  );
}
