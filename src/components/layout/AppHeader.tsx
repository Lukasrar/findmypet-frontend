import { ChevronDown, LogOut, Menu, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { setAccessToken } from "../../lib/api";
import { Logo } from "../brand/Logo";
import { Button } from "../ui/button";

export function AppHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const navigate = useNavigate();

  function signOut() {
    setAccessToken(null);
    navigate("/entrar");
  }

  return (
    <header className="relative z-10 border-b border-border bg-white">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 md:px-8">
        <div className="flex items-center gap-10">
          <Logo />
          <nav className="hidden items-center gap-7 md:flex" aria-label="Navegação do app">
            <Link className="text-sm font-semibold text-ink hover:text-primary" to="/meus-pets">
              Meus pets
            </Link>
            <Link className="text-sm font-medium text-muted hover:text-ink" to="/perdidos">
              Pets perdidos
            </Link>
          </nav>
        </div>
        <div className="relative hidden md:block">
          <Button
            aria-expanded={accountOpen}
            className="gap-2 px-2"
            onClick={() => setAccountOpen((open) => !open)}
            variant="ghost"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-primary">
              <UserRound aria-hidden size={18} />
            </span>
            <ChevronDown aria-hidden size={16} />
          </Button>
          {accountOpen && (
            <div className="absolute right-0 top-full mt-2 w-44 rounded-card border border-border bg-white p-1 shadow-lg">
              <Link
                className="flex items-center gap-2 rounded-control px-3 py-2.5 text-sm text-ink hover:bg-canvas"
                onClick={() => setAccountOpen(false)}
                to="/perfil"
              >
                <UserRound size={16} /> Perfil
              </Link>
              <button
                className="flex w-full items-center gap-2 rounded-control px-3 py-2.5 text-left text-sm text-muted hover:bg-canvas"
                onClick={signOut}
                type="button"
              >
                <LogOut size={16} /> Sair
              </button>
            </div>
          )}
        </div>
        <Button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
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
          aria-label="Navegação compacta do app"
          className="absolute left-0 right-0 top-full flex flex-col border-b border-border bg-white p-4 shadow-sm md:hidden"
        >
          <Link className="rounded-control px-3 py-3 text-sm font-semibold text-ink" onClick={() => setMenuOpen(false)} to="/meus-pets">
            Meus pets
          </Link>
          <Link className="rounded-control px-3 py-3 text-sm font-medium text-ink" onClick={() => setMenuOpen(false)} to="/perdidos">
            Pets perdidos
          </Link>
          <Link className="rounded-control px-3 py-3 text-sm font-medium text-ink" onClick={() => setMenuOpen(false)} to="/perfil">
            Perfil
          </Link>
          <button className="rounded-control px-3 py-3 text-left text-sm font-medium text-muted" onClick={signOut} type="button">
            Sair
          </button>
        </nav>
      )}
    </header>
  );
}
