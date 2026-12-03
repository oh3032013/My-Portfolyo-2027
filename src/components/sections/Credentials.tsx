import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { getCertifications, getEvents, getSiteSettings } from "@/lib/content";
import { localize } from "@/lib/localized";
import { formatDate } from "@/lib/utils";
import type { Locale } from "@/types";

export async function Credentials() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("sections");
  const tCredentials = await getTranslations("credentials");
  const [allCertifications, events, settings] = await Promise.all([
    getCertifications(),
    getEvents(),
    getSiteSettings(),
  ]);
  const selectedCertifications = allCertifications.filter(
    (certification) => certification.isSelected,
  );
  const copy = localize(settings.siteCopy, locale);

  const verifyLabel = copy?.verifyCredential?.trim() || tCredentials("verify");

  return (
    <section id="credentials" className="border-t border-line bg-surface">
      <div className="container-page section-pad">
        <SectionHeading
          index={copy?.credentialsIndex?.trim() || t("credentialsIndex")}
          kicker={copy?.credentialsKicker?.trim() || tCredentials("kicker")}
          title={copy?.credentialsTitle?.trim() || tCredentials("title")}
          description={
            copy?.credentialsDescription?.trim() || tCredentials("description")
          }
        />

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h3 className="kicker kicker-strong">
              {copy?.certificationsHeading?.trim() ||
                tCredentials("certifications")}
            </h3>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {selectedCertifications.map((certification, index) => {
                const translation = localize(
                  certification.translations,
                  locale,
                );
                return (
                  <li
                    key={certification.id}
                    className="group grid grid-cols-[2rem_1fr_auto] items-start gap-4 py-5"
                  >
                    <span className="pt-1 font-mono text-[10px] text-accent">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        {certification.issuer}
                      </p>
                      <p className="mt-1.5 text-[1.02rem] leading-snug">
                        {translation?.title}
                      </p>
                      {certification.credentialUrl ? (
                        <a
                          href={certification.credentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent"
                        >
                          {verifyLabel}
                          <ArrowUpRight
                            className="h-3 w-3 rtl:-scale-x-100"
                            aria-hidden
                          />
                        </a>
                      ) : null}
                    </div>
                    <span className="pt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      {formatDate(certification.issueDate, locale)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <h3 className="kicker kicker-strong">
              {copy?.eventsHeading?.trim() || tCredentials("events")}
            </h3>
            {events.length ? (
              <ol className="mt-4 divide-y divide-line border-y border-line">
                {events.slice(0, 5).map((event) => {
                  const translation = localize(event.translations, locale);
                  return (
                    <li key={event.id} className="py-4">
                      <div className="flex items-center justify-between gap-3">
                        <time
                          dateTime={event.eventDate}
                          className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                        >
                          {formatDate(event.eventDate, locale)}
                        </time>
                        <span className="chip py-0.5 text-[9px]">
                          {tCredentials(`roles.${event.role}`)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm leading-snug">
                            {event.linkUrl ? (
                              <a
                                href={event.linkUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="link-underline"
                              >
                                {translation?.title}
                              </a>
                            ) : (
                              translation?.title
                            )}
                          </p>
                          {translation?.description ? (
                            <p className="mt-1 text-xs leading-relaxed text-muted">
                              {translation.description}
                            </p>
                          ) : null}
                        </div>
                        {event.location ? (
                          <p className="shrink-0 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                            {event.location}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="mt-4 text-sm text-muted">
                {copy?.noEventsText?.trim() || tCredentials("noEvents")}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
