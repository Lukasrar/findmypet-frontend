import { useI18n } from "../../i18n";

export function LanguageSelector() {
  const { language, setLanguage } = useI18n();

  return (
    <select
      aria-label="Select language"
      className="h-9 rounded-control border border-border bg-white px-2 text-sm font-medium text-ink"
      onChange={(event) => setLanguage(event.target.value === "pt" ? "pt" : "en")}
      value={language}
    >
      <option value="en">English</option>
      <option value="pt">Português</option>
    </select>
  );
}
