import { Link } from "react-router-dom";
import { cn } from "../../lib/utils";

interface LogoProps {
  className?: string;
  to?: string;
}

export function Logo({ className, to = "/" }: LogoProps) {
  return (
    <Link
      aria-label="fyndmypet - início"
      className={cn("text-[22px] font-extrabold tracking-[-0.06em]", className)}
      to={to}
    >
      <span className="text-primary">fynd</span>
      <span className="text-ink">mypet</span>
    </Link>
  );
}
