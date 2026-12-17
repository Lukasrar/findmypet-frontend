import { MessageCircle } from "lucide-react";
import { useI18n } from "../../i18n";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";

export function WhatsAppButton({
  phone,
  message,
  className,
}: {
  phone: string;
  message?: string;
  className?: string;
}) {
  const { t } = useI18n();
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  const number = phone.replace(/\D/g, "");

  return (
    <Button
      asChild
      className={cn("w-full", className)}
      variant="whatsapp"
    >
      <a
        aria-label={t("whatsappContact")}
        href={`https://wa.me/${number}${query}`}
        rel="noreferrer"
        target="_blank"
      >
        <MessageCircle aria-hidden size={18} />
        {t("whatsappContact")}
      </a>
    </Button>
  );
}
