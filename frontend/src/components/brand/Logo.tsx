import { Link } from "react-router-dom";
import { usePublicSettings } from "../../hooks/usePublicSettings";
import { cn } from "../../lib/cn";

interface LogoProps {
  className?: string;
  compact?: boolean;
}

export function Logo({ className, compact = false }: LogoProps) {
  const settings = usePublicSettings()?.settings;
  const name = settings?.name || "AS Studio";
  const tagline = settings?.tagline || "Barbearia";
  const logoUrl = settings?.logoUrl || "";

  return (
    <Link to="/" className={cn("group inline-flex items-center gap-3", className)} aria-label={`${name} — página inicial`}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={name}
          className={cn("object-contain", compact ? "h-11 w-11" : "h-11 w-auto max-w-[190px]")}
        />
      ) : (
        <>
          <span className="relative grid h-11 w-11 shrink-0 place-items-center border border-cream/60 transition-colors duration-500 group-hover:border-cream">
            <span className="absolute inset-[3px] border border-cream/20" />
            <span className="font-display text-xl leading-none tracking-tight text-cream-light">AS</span>
          </span>
          {!compact && (
            <span className="flex flex-col">
              <span className="font-display text-xl leading-none tracking-wide text-bone">{name}</span>
              <span className="mt-1 text-[0.55rem] font-medium uppercase tracking-luxe text-cream/90">{tagline}</span>
            </span>
          )}
        </>
      )}
    </Link>
  );
}