import { getTranslations } from "next-intl/server";

export async function Marquee() {
  const t = await getTranslations("marquee");
  const items = [
    t("web"),
    t("apps"),
    t("games"),
    t("ai"),
    t("automation"),
    t("video"),
  ];

  return (
    <div className="marquee overflow-hidden border-y border-line bg-ink py-3.5 text-paper">
      <div className="marquee-track items-center">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
            {items.map((item) => (
              <span
                key={`${copy}-${item}`}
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
