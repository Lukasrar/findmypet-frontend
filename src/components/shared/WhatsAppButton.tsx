import { MessageCircle } from "lucide-react";
import { useI18n } from "../../i18n";
import { Button } from "../ui/button";

export function WhatsAppButton({
  phone,
  message,
}: {
  phone: string;
  message?: string;
}) {
  const { t } = useI18n();
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  const number = phone.replace(/\D/g, "");

  return (
    <Button
      asChild
      className="w-full"
      variant="whatsapp"
    >
      <a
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
