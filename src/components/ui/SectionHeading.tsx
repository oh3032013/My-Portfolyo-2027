import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  index: string;
  kicker: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  titleClassName?: string;
};

export function SectionHeading({
  index,
  kicker,
  title,
  description,
  action,
  className,
  titleClassName,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-8 border-t border-line pt-7 md:flex-row md:items-end md:justify-between md:gap-12",
        className,
      )}
    >
      <div className="max-w-3xl">
        <p className="kicker flex flex-wrap items-center gap-3">
          <span className="text-accent">{index}</span>
          <span className="h-px w-8 bg-line-strong" aria-hidden />
          <span>{kicker}</span>
        </p>
        <h2
          className={cn(
            "mt-6 font-display text-[clamp(2.35rem,5vw,4.7rem)] leading-[0.94] tracking-[-0.035em]",
            titleClassName,
          )}
        >
          {title}
        </h2>
      </div>
      {(description || action) && (
        <div className="flex max-w-sm shrink-0 flex-col items-start gap-5 md:pb-1">
          {description ? (
            <p className="text-sm leading-relaxed text-muted">{description}</p>
          ) : null}
          {action}
        </div>
      )}
    </div>
  );
}
