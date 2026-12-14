import { MessageCircle } from "lucide-react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppHeader } from "./components/layout/AppHeader";
import { PublicHeader } from "./components/layout/PublicHeader";
import { EmptyState } from "./components/shared/FeedbackStates";
import { Button } from "./components/ui/button";

const routeContent: Record<string, { title: string; description: string }> = {
  "/entrar": {
    title: "Entre ou crie sua conta",
    description: "A área de autenticação será construída na próxima etapa.",
  },
  "/recuperar-senha": {
    title: "Recuperar senha",
    description: "A recuperação de acesso será construída na próxima etapa.",
  },
  "/meus-pets": {
    title: "Meus pets",
    description: "Seus pets e respectivos QR codes aparecerão aqui.",
  },
  "/pets/novo": {
    title: "Cadastrar pet",
    description: "O formulário de cadastro do pet será construído na próxima etapa.",
  },
  "/pets/:id/editar": {
    title: "Editar pet",
    description: "O formulário de edição do pet será construído na próxima etapa.",
  },
  "/pets/:id": {
    title: "Detalhes do pet",
    description: "As informações e leituras do QR code aparecerão aqui.",
  },
  "/p/:code": {
    title: "Pet identificado",
    description: "Esta será a página pública acessada ao escanear o QR code.",
  },
  "/perdidos": {
    title: "Pets perdidos",
    description: "Pets marcados como perdidos aparecerão nesta lista pública.",
  },
  "/perfil": {
    title: "Meu perfil",
    description: "As informações da sua conta serão gerenciadas aqui.",
  },
};

function Placeholder({ title, description }: { title: string; description: string }) {
  return (
    <main className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
      <h1 className="m-0 text-3xl font-bold tracking-tight text-ink">{title}</h1>
      <p className="mb-8 mt-3 max-w-xl text-base leading-7 text-muted">{description}</p>
      <EmptyState
        description="Esta tela está preparada para receber a implementação da próxima tarefa."
        title="Em breve"
      />
    </main>
  );
}

function LandingPage() {
  return (
    <main>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-[1.1fr_0.9fr] md:px-8 md:py-24">
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-primary">
            Mais tranquilidade para você e seu pet
          </p>
          <h1 className="m-0 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-ink md:text-5xl">
            Se ele se perder, fica mais fácil encontrar.
          </h1>
          <p className="mb-8 mt-5 max-w-xl text-lg leading-8 text-muted">
            Uma plaquinha com QR code conecta quem encontrou seu pet diretamente a você.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/entrar?modo=cadastro">Criar conta grátis</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/perdidos">Ver pets perdidos</Link>
            </Button>
          </div>
        </div>
        <div className="rounded-card border border-border bg-white p-8 shadow-sm md:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary">
            <MessageCircle aria-hidden size={30} />
          </div>
          <h2 className="mb-2 mt-5 text-center text-xl font-bold text-ink">Um reencontro começa aqui</h2>
          <p className="m-0 text-center text-sm leading-6 text-muted">
            O QR code mostra as informações essenciais do pet e permite contato pelo WhatsApp.
          </p>
        </div>
      </section>
      <section className="border-y border-border bg-white" id="como-funciona">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
          <h2 className="m-0 text-2xl font-bold text-ink">Como funciona</h2>
          <p className="mb-0 mt-3 max-w-2xl text-muted">
            Cadastre seu pet, coloque o QR code na coleira e receba um aviso quando alguém escanear.
          </p>
        </div>
      </section>
    </main>
  );
}

function getRouteContent(pathname: string) {
  if (pathname.startsWith("/pets/") && pathname.endsWith("/editar")) {
    return routeContent["/pets/:id/editar"];
  }
  if (pathname.startsWith("/pets/")) return routeContent["/pets/:id"];
  if (pathname.startsWith("/p/")) return routeContent["/p/:code"];
  return routeContent[pathname];
}

function RoutePlaceholder() {
  const location = useLocation();
  const content = getRouteContent(location.pathname);
  if (!content) return <Navigate replace to="/" />;
  return <Placeholder {...content} />;
}

export default function App() {
  const location = useLocation();
  const isAppRoute =
    location.pathname === "/meus-pets" ||
    location.pathname === "/perfil" ||
    location.pathname.startsWith("/pets/");

  return (
    <div className="min-h-screen bg-canvas">
      {isAppRoute ? <AppHeader /> : <PublicHeader />}
      <Routes>
        <Route element={<LandingPage />} path="/" />
        {Object.keys(routeContent).map((path) => (
          <Route element={<RoutePlaceholder />} key={path} path={path} />
        ))}
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </div>
  );
}
