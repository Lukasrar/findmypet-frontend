import type { HTMLAttributes } from "react";
import { useI18n } from "../../i18n";
import { cn } from "../../lib/utils";

type StatusBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  status: "lost" | "active" | "archived" | "unavailable";
};

const statusStyles = {
  lost: "bg-danger text-white",
  active: "bg-primary-soft text-primary",
  archived: "bg-border-strong text-muted",
  unavailable: "bg-border-strong text-muted",
};

const statusLabels = {
  lost: "statusLost",
  active: "statusActive",
  archived: "statusArchived",
  unavailable: "statusQrUnavailable",
} as const;

export function StatusBadge({ className, status, ...props }: StatusBadgeProps) {
  const { t } = useI18n();

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold tracking-wide",
        statusStyles[status],
        className,
      )}
      {...props}
    >
      {t(statusLabels[status])}
    </span>
  );
}
