import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../lib/cn";

type Variant = "primary" | "outline" | "ghost";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-cream text-onAccent hover:bg-cream-light shadow-[0_12px_40px_-12px_rgba(212,190,162,0.55)]",
  outline:
    "border border-cream/50 text-cream-light hover:border-cream hover:bg-cream/10",
  ghost: "text-bone/80 hover:text-cream-light",
};

const sizes: Record<Size, string> = {
  md: "px-5 py-2.5 text-[0.68rem] sm:px-6 sm:py-3 sm:text-[0.72rem]",
  lg: "px-6 py-3 text-[0.72rem] sm:px-8 sm:py-4 sm:text-[0.76rem]",
};

const base =
  "group inline-flex items-center justify-center gap-3 rounded-none font-semibold uppercase tracking-luxe transition-all duration-500 ease-silk disabled:cursor-not-allowed disabled:opacity-50";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  withArrow?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  withArrow = false,
  className,
  children,
  ...props
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
      {withArrow && <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
    </button>
  );
}

interface ButtonLinkProps extends CommonProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "children"> {
  to?: string;
  href?: string;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  withArrow = false,
  className,
  children,
  to,
  href,
  ...props
}: ButtonLinkProps) {
  const classes = cn(base, variants[variant], sizes[size], className);
  const content = (
    <>
      {children}
      {withArrow && (
        <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...(props as Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">)}>
        {content}
      </Link>
    );
  }

  return (
    <a href={href} className={classes} {...props}>
      {content}
    </a>
  );
}
