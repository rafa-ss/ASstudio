import { cn } from "../../lib/cn";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({ eyebrow, title, description, align = "left", className }: SectionHeadingProps) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl", className)}>
      <div className={cn("mb-3 flex items-center gap-3 sm:mb-5 sm:gap-4", align === "center" && "justify-center")}>
        <span className="h-px w-10 bg-cream/70" />
        <span className="text-[0.68rem] font-semibold uppercase tracking-luxe text-cream">{eyebrow}</span>
        {align === "center" && <span className="h-px w-10 bg-cream/70" />}
      </div>
      <h2 className="font-display text-[2rem] font-medium leading-[1.05] text-bone sm:text-5xl lg:text-[3.4rem]">{title}</h2>
      {description && <p className="mt-3 text-sm leading-relaxed text-mist sm:mt-5 sm:text-lg">{description}</p>}
    </div>
  );
}
