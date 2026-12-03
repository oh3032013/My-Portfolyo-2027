import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { ContactForm } from "@/components/sections/ContactForm";
import { CopyEmail } from "@/components/sections/CopyEmail";
import { siteConfig } from "@/data/site";
import { getSiteSettings } from "@/lib/content";
import { localize } from "@/lib/localized";
import type { Locale } from "@/types";

const socialLabels: Record<string, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  x: "X",
  whatsapp: "WhatsApp",
};

export async function Contact() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("contact");
  const tSections = await getTranslations("sections");
  const settings = await getSiteSettings();
  const copy = localize(settings.siteCopy, locale);

  const email = settings.email || siteConfig.email;
  const bookingUrl = settings.bookingUrl ?? siteConfig.bookingUrl;
  const socials = [
    ...Object.entries(settings.socialLinks)
      .filter((entry): entry is [string, string] => Boolean(entry[1]))
      .map(([key, url]) => ({
        key,
        label: socialLabels[key] ?? key,
        url,
      })),
    ...settings.brand.customSocials.map((item, idx) => ({
      key: `custom-${idx}-${item.label}`,
      label: item.label,
      url: item.url,
    })),
  ];

  const bookingLabel = copy?.contactBookingLabel?.trim() || t("bookingLabel");

  return (
    <section id="contact" className="section-pad">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="kicker flex items-center gap-3">
              <span className="text-accent">
                {copy?.contactIndex?.trim() || tSections("contactIndex")}
              </span>
              <span className="h-px w-8 bg-line-strong" aria-hidden />
              <span>{copy?.contactKicker?.trim() || t("kicker")}</span>
            </p>
            <h2 className="mt-6 font-display text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[0.95] tracking-[-0.035em]">
              {copy?.contactTitle?.trim() || t("title")}
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
              {copy?.contactDescription?.trim() || t("description")}
            </p>

            <div className="mt-9">
              <p className="kicker">
                {copy?.contactEmailLabel?.trim() || t("emailLabel")}
              </p>
              <CopyEmail email={email} />
            </div>

            {bookingUrl ? (
              <div className="mt-7">
                <p className="kicker">{bookingLabel}</p>
                <a
                  href={bookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-2 inline-flex items-center gap-2 text-[0.95rem] text-ink"
                >
                  <span className="link-underline">{bookingLabel}</span>
                  <ArrowUpRight
                    className="h-4 w-4 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
                    aria-hidden
                  />
                </a>
              </div>
            ) : null}

            <div className="mt-7">
              <p className="kicker">
                {copy?.contactSocialsLabel?.trim() || t("socialsLabel")}
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                {socials.map((item) => (
                  <li key={item.key}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="link-underline font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-ink"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm
              submitLabel={copy?.formSubmitLabel}
              privacyNote={copy?.formPrivacyNote}
              successMessage={copy?.formSuccessMessage}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
