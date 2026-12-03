import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { ContactForm } from "@/components/sections/ContactForm";
import { CopyEmail } from "@/components/sections/CopyEmail";
import { siteConfig } from "@/data/site";
import { getSiteSettings } from "@/lib/content";

const socialLabels: Record<string, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  x: "X",
  whatsapp: "WhatsApp",
};

export async function Contact() {
  const t = await getTranslations("contact");
  const tSections = await getTranslations("sections");
  const settings = await getSiteSettings();
  const email = settings.email || siteConfig.email;
  const bookingUrl = settings.bookingUrl ?? siteConfig.bookingUrl;
  const socials = Object.entries(settings.socialLinks).filter(
    (entry): entry is [string, string] => Boolean(entry[1]),
  );

  return (
    <section id="contact" className="section-pad">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="kicker flex items-center gap-3">
              <span className="text-accent">{tSections("contactIndex")}</span>
              <span className="h-px w-8 bg-line-strong" aria-hidden />
              <span>{t("kicker")}</span>
            </p>
            <h2 className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[0.95] tracking-[-0.035em]">
              {t("title")}
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
              {t("description")}
            </p>

            <div className="mt-9">
              <p className="kicker">{t("emailLabel")}</p>
              <CopyEmail email={email} />
            </div>

            <div className="mt-7">
              <p className="kicker">{t("bookingLabel")}</p>
              <a
                href={bookingUrl}
                target="_blank"
                rel="noreferrer"
                className="group mt-2 inline-flex items-center gap-2 text-[0.95rem] text-ink"
              >
                <span className="link-underline">{t("bookingLabel")}</span>
                <ArrowUpRight
                  className="h-4 w-4 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
                  aria-hidden
                />
              </a>
            </div>

            <div className="mt-7">
              <p className="kicker">{t("socialsLabel")}</p>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                {socials.map(([key, url]) => (
                  <li key={key}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="link-underline font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-ink"
                    >
                      {socialLabels[key] ?? key}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
