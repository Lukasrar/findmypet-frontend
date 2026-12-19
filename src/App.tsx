import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { AppHeader } from "./components/layout/AppHeader";
import { PublicHeader } from "./components/layout/PublicHeader";
import { EmptyState, LoadingState } from "./components/shared/FeedbackStates";
import { AuthPage } from "./components/auth/AuthPage";
import { PasswordRecoveryPage } from "./components/auth/PasswordRecoveryPage";
import { PetsDashboard } from "./components/pets/PetsDashboard";
import { LandingPage } from "./components/landing/LandingPage";
import { PetFormPage } from "./components/pets/PetFormPage";
import { LostPetsPage } from "./components/pets/LostPetsPage";
import { PublicPetPage } from "./components/pets/PublicPetPage";
import { ProfilePage } from "./components/profile/ProfilePage";
import { useI18n, type TranslationKey } from "./i18n";
import { getAccessToken, getRefreshToken } from "./lib/api";

const PetDetailsPage = lazy(() =>
  import("./components/pets/PetDetailsPage").then(({ PetDetailsPage }) => ({
    default: PetDetailsPage,
  })),
);

const routeContent: Record<
  string,
  { title: TranslationKey; description: TranslationKey }
> = {
  "/pets/:id": {
    title: "petDetails",
    description: "petDetailsDescription",
  },
};

function Placeholder({
  title,
  description,
}: {
  title: TranslationKey;
  description: TranslationKey;
}) {
  const { t } = useI18n();

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
      <h1 className="m-0 text-3xl font-bold tracking-tight text-ink">
        {t(title)}
      </h1>
      <p className="mb-8 mt-3 max-w-xl text-base leading-7 text-muted">
        {t(description)}
      </p>
      <EmptyState description={t("nextTask")} title={t("comingSoon")} />
    </main>
  );
}

function getRouteContent(pathname: string) {
  if (pathname.startsWith("/pets/") && pathname.endsWith("/editar")) {
    return routeContent["/pets/:id/editar"];
  }
  if (pathname.startsWith("/pets/")) return routeContent["/pets/:id"];
  return routeContent[pathname];
}

function RoutePlaceholder() {
  const location = useLocation();
  const content = getRouteContent(location.pathname);
  if (!content) return <Navigate replace to="/" />;
  return <Placeholder {...content} />;
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  return getAccessToken() ? children : <Navigate replace to="/entrar" />;
}

export default function App() {
  const location = useLocation();
  const isLoggedIn = Boolean(getAccessToken() || getRefreshToken());
  const isAppRoute =
    location.pathname === "/meus-pets" ||
    location.pathname === "/perfil" ||
    location.pathname.startsWith("/pets/") ||
    (location.pathname === "/perdidos" && isLoggedIn);
  const isPublicPetRoute = location.pathname.startsWith("/p/");

  if (location.pathname === "/entrar") {
    return getAccessToken() ? (
      <Navigate replace to="/meus-pets" />
    ) : (
      <AuthPage />
    );
  }
  if (location.pathname === "/recuperar-senha") return <PasswordRecoveryPage />;

  return (
    <div className="min-h-screen bg-canvas">
      {isPublicPetRoute ? null : isAppRoute ? <AppHeader /> : <PublicHeader />}
      <Routes>
        <Route element={<LandingPage />} path="/" />
        <Route
          element={
            <ProtectedRoute>
              <PetsDashboard />
            </ProtectedRoute>
          }
          path="/meus-pets"
        />
        <Route
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
          path="/perfil"
        />
        <Route
          element={
            <ProtectedRoute>
              <PetFormPage />
            </ProtectedRoute>
          }
          path="/pets/novo"
        />
        <Route
          element={
            <ProtectedRoute>
              <PetFormPage />
            </ProtectedRoute>
          }
          path="/pets/:id/editar"
        />
        <Route
          element={
            <ProtectedRoute>
              <Suspense fallback={<main className="mx-auto max-w-6xl px-5 py-12 md:px-8"><LoadingState /></main>}>
                <PetDetailsPage />
              </Suspense>
            </ProtectedRoute>
          }
          path="/pets/:id"
        />
        <Route element={<LostPetsPage />} path="/perdidos" />
        <Route element={<PublicPetPage />} path="/p/:code" />
        {Object.keys(routeContent).map((path) => (
          <Route
            element={
              <ProtectedRoute>
                <RoutePlaceholder />
              </ProtectedRoute>
            }
            key={path}
            path={path}
          />
        ))}
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </div>
  );
}
