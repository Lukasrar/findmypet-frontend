import { AlertCircle, LoaderCircle } from "lucide-react";
import { Button } from "../ui/button";

export function LoadingState({ label = "Carregando..." }: { label?: string }) {
  return (
    <div
      aria-live="polite"
      className="flex min-h-40 flex-col items-center justify-center gap-3 text-sm text-muted"
    >
      <LoaderCircle aria-hidden className="animate-spin text-primary" size={22} />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({
  message = "Não foi possível carregar as informações.",
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <div
      aria-live="assertive"
      className="flex min-h-40 flex-col items-center justify-center gap-3 text-center"
    >
      <AlertCircle aria-hidden className="text-danger" size={24} />
      <p className="m-0 text-sm text-muted">{message}</p>
      <Button onClick={onRetry} size="sm" variant="outline">
        Tentar novamente
      </Button>
    </div>
  );
}

export function EmptyState({
  title = "Nada por aqui ainda",
  description = "Quando houver informações, elas aparecerão nesta área.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="rounded-card border border-border bg-white px-6 py-12 text-center">
      <h2 className="m-0 text-lg font-bold text-ink">{title}</h2>
      <p className="mb-0 mt-2 text-sm text-muted">{description}</p>
    </div>
  );
}
