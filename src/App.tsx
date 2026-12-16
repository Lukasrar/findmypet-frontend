import { MessageCircle } from "lucide-react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppHeader } from "./components/layout/AppHeader";
import { PublicHeader } from "./components/layout/PublicHeader";
import { EmptyState } from "./components/shared/FeedbackStates";
import { Button } from "./components/ui/button";
import { AuthPage } from "./components/auth/AuthPage";
import { PasswordRecoveryPage } from "./components/auth/PasswordRecoveryPage";
import { PetsDashboard } from "./components/pets/PetsDashboard";
import { PetFormPage } from "./components/pets/PetFormPage";
import { useI18n, type TranslationKey } from "./i18n";

const routeContent: Record<string, { title: TranslationKey; description: TranslationKey }> = {
  "/pets/:id": {
    title: "petDetails",
    description: "petDetailsDescription",
  },
  "/p/:code": {
    title: "identifiedPet",
    description: "identifiedPetDescription",
  },
  "/perdidos": {
    title: "lostPets",
    description: "lostPetsDescription",
  },
  "/perfil": {
    title: "myProfile",
    description: "profileDescription",
  },
};

function Placeholder({ title, description }: { title: TranslationKey; description: TranslationKey }) {
  const { t } = useI18n();

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
      <h1 className="m-0 text-3xl font-bold tracking-tight text-ink">{t(title)}</h1>
      <p className="mb-8 mt-3 max-w-xl text-base leading-7 text-muted">{t(description)}</p>
      <EmptyState
        description={t("nextTask")}
        title={t("comingSoon")}
      />
    </main>
  );
}

function LandingPage() {
  const { t } = useI18n();

  return (
    <main>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-[1.1fr_0.9fr] md:px-8 md:py-24">
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-primary">
            {t("peaceOfMind")}
          </p>
          <h1 className="m-0 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-ink md:text-5xl">
            {t("lostPetHeadline")}
          </h1>
          <p className="mb-8 mt-5 max-w-xl text-lg leading-8 text-muted">
            {t("qrTagDescription")}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/entrar?modo=cadastro">{t("createFreeAccount")}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/perdidos">{t("viewLostPets")}</Link>
            </Button>
          </div>
        </div>
        <div className="rounded-card border border-border bg-white p-8 shadow-sm md:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary">
            <MessageCircle aria-hidden size={30} />
          </div>
          <h2 className="mb-2 mt-5 text-center text-xl font-bold text-ink">{t("reunionStartsHere")}</h2>
          <p className="m-0 text-center text-sm leading-6 text-muted">
            {t("qrContactDescription")}
          </p>
        </div>
      </section>
      <section className="border-y border-border bg-white" id="como-funciona">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
          <h2 className="m-0 text-2xl font-bold text-ink">{t("howItWorks")}</h2>
          <p className="mb-0 mt-3 max-w-2xl text-muted">
            {t("howItWorksDescription")}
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

  if (location.pathname === "/entrar") return <AuthPage />;
  if (location.pathname === "/recuperar-senha") return <PasswordRecoveryPage />;

  return (
    <div className="min-h-screen bg-canvas">
      {isAppRoute ? <AppHeader /> : <PublicHeader />}
      <Routes>
        <Route element={<LandingPage />} path="/" />
        <Route element={<PetsDashboard />} path="/meus-pets" />
        <Route element={<PetFormPage />} path="/pets/novo" />
        <Route element={<PetFormPage />} path="/pets/:id/editar" />
        {Object.keys(routeContent).map((path) => (
          <Route element={<RoutePlaceholder />} key={path} path={path} />
        ))}
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </div>
  );
}
