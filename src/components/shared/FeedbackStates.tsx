import { AlertCircle, LoaderCircle } from "lucide-react";
import { useI18n } from "../../i18n";
import { Button } from "../ui/button";

export function LoadingState({ label }: { label?: string }) {
  const { t } = useI18n();

  return (
    <div
      aria-live="polite"
      className="flex min-h-40 flex-col items-center justify-center gap-3 text-sm text-muted"
    >
      <LoaderCircle aria-hidden className="animate-spin text-primary" size={22} />
      <span>{label ?? t("loading")}</span>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  const { t } = useI18n();

  return (
    <div
      aria-live="assertive"
      className="flex min-h-40 flex-col items-center justify-center gap-3 text-center"
    >
      <AlertCircle aria-hidden className="text-danger" size={24} />
      <p className="m-0 text-sm text-muted">{message ?? t("loadError")}</p>
      <Button onClick={onRetry} size="sm" variant="outline">
        {t("tryAgain")}
      </Button>
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title?: string;
  description?: string;
}) {
  const { t } = useI18n();

  return (
    <div className="rounded-card border border-border bg-white px-6 py-12 text-center">
      <h2 className="m-0 text-lg font-bold text-ink">{title ?? t("emptyTitle")}</h2>
      <p className="mb-0 mt-2 text-sm text-muted">{description ?? t("emptyDescription")}</p>
    </div>
  );
}
