import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";

interface LogoProps {
  className?: string;
  compact?: boolean;
}

export function Logo({ className, compact = false }: LogoProps) {
  return (
    <Link to="/" className={cn("group inline-flex items-center gap-3", className)} aria-label="AS Studio — página inicial">
      <span className="relative grid h-11 w-11 place-items-center border border-cream/60 transition-colors duration-500 group-hover:border-cream">
        <span className="absolute inset-[3px] border border-cream/20" />
        <span className="font-display text-xl leading-none tracking-tight text-cream-light">AS</span>
      </span>
      {!compact && (
        <span className="flex flex-col">
          <span className="font-display text-xl leading-none tracking-wide text-bone">AS Studio</span>
          <span className="mt-1 text-[0.55rem] font-medium uppercase tracking-luxe text-cream/90">Barbearia</span>
        </span>
      )}
    </Link>
  );
}
