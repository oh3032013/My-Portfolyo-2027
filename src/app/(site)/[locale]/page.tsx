import { setRequestLocale } from "next-intl/server";

import { About } from "@/components/sections/About";
import { ArchiveSection } from "@/components/sections/ArchiveSection";
import { Contact } from "@/components/sections/Contact";
import { Credentials } from "@/components/sections/Credentials";
import { FeaturedWork } from "@/components/sections/FeaturedWork";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <Marquee />
      <FeaturedWork />
      <ArchiveSection />
      <About />
      <Credentials />
      <Contact />
    </>
  );
}
