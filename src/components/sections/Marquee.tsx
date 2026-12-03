import { getLocale, getTranslations } from "next-intl/server";

import { getSiteSettings } from "@/lib/content";
import { localize } from "@/lib/localized";
import type { Locale } from "@/types";

export async function Marquee() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("marquee");
  const settings = await getSiteSettings();
  const siteCopy = localize(settings.siteCopy, locale);

  const fallbackItems = [
    t("web"),
    t("apps"),
    t("games"),
    t("ai"),
    t("automation"),
    t("video"),
  ];

  const items =
    siteCopy?.marqueeItems && siteCopy.marqueeItems.length > 0
      ? siteCopy.marqueeItems
      : fallbackItems;

  return (
    <div className="marquee overflow-hidden border-y border-line bg-ink py-3.5 text-paper">
      <div className="marquee-track items-center">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
            {items.map((item, idx) => (
              <span
                key={`${copy}-${idx}-${item}`}
                className="flex items-center whitespace-nowrap font-mono text-[0.7rem] uppercase tracking-[0.2em]"
              >
                <span className="px-6">{item}</span>
                <span className="text-accent" aria-hidden>
                  ✳
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
