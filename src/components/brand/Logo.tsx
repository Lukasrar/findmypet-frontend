import { Link } from "react-router-dom";
import { cn } from "../../lib/utils";

interface LogoProps {
  className?: string;
  inverse?: boolean;
  to?: string;
}

export function Logo({ className, inverse = false, to = "/" }: LogoProps) {
  return (
    <Link
      aria-label="fyndmypet - home"
      className={cn("text-[22px] font-extrabold tracking-[-0.06em]", className)}
      to={to}
    >
      <span className="text-primary">fynd</span>
      <span className={inverse ? "text-white" : "text-ink"}>mypet</span>
    </Link>
  );
}
