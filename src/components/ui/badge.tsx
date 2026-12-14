import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type StatusBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  status: "lost" | "active" | "archived";
};

const statusStyles = {
  lost: "bg-danger text-white",
  active: "bg-primary-soft text-primary",
  archived: "bg-border-strong text-muted",
};

const statusLabels = {
  lost: "PERDIDO",
  active: "QR ATIVO",
  archived: "ARQUIVADO",
};

export function StatusBadge({ className, status, ...props }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold tracking-wide",
        statusStyles[status],
        className,
      )}
      {...props}
    >
      {statusLabels[status]}
    </span>
  );
}
