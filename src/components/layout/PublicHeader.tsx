import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../../i18n";
import { Logo } from "../brand/Logo";
import { LanguageSelector } from "../shared/LanguageSelector";
import { Button } from "../ui/button";

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 md:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          <a className="text-sm font-medium text-muted hover:text-ink" href="/#como-funciona">
            {t("howItWorks")}
          </a>
          <Link className="text-sm font-medium text-muted hover:text-ink" to="/perdidos">
            {t("lostPets")}
          </Link>
          <LanguageSelector />
          <Link className="rounded-control px-4 py-2 text-sm font-semibold text-muted hover:bg-canvas" to="/entrar">
            {t("signIn")}
          </Link>
          <Button asChild size="sm">
            <Link to="/entrar?modo=cadastro">{t("createFreeAccount")}</Link>
          </Button>
        </nav>
        <Button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          size="icon"
          variant="ghost"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </Button>
      </div>
      {menuOpen && (
        <nav
          aria-label="Compact navigation"
          className="absolute left-0 right-0 top-full flex flex-col gap-1 border-b border-border bg-white p-4 shadow-sm md:hidden"
        >
          <a className="rounded-control px-3 py-3 text-sm font-medium text-ink" href="/#como-funciona" onClick={() => setMenuOpen(false)}>
            {t("howItWorks")}
          </a>
          <Link className="rounded-control px-3 py-3 text-sm font-medium text-ink" onClick={() => setMenuOpen(false)} to="/perdidos">
            {t("lostPets")}
          </Link>
          <Link className="rounded-control px-3 py-3 text-sm font-medium text-ink" onClick={() => setMenuOpen(false)} to="/entrar">
            {t("signIn")}
          </Link>
          <div className="px-3 py-2">
            <LanguageSelector />
          </div>
          <Button asChild className="mt-1">
            <Link onClick={() => setMenuOpen(false)} to="/entrar?modo=cadastro">{t("createFreeAccount")}</Link>
          </Button>
        </nav>
      )}
    </header>
  );
}
