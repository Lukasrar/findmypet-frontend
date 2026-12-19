import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { PawPrint, Plus } from "lucide-react";
import { useI18n } from "../../i18n";
import { getPetQrToken, getPets, type PetListItem } from "../../lib/pets";
import { getPublicPetPhotoUrl } from "../../lib/public-pets";
import { ErrorState, LoadingState } from "../shared/FeedbackStates";
import { StatusBadge } from "../ui/badge";
import { Button } from "../ui/button";

function getSpeciesLabel(species: PetListItem["species"], t: (key: "dog" | "cat") => string) {
  return t(species);
}

function PetCard({ pet }: { pet: PetListItem }) {
  const { t } = useI18n();
  const [imageUnavailable, setImageUnavailable] = useState(!pet.photoId);
  const hasQrToken = Boolean(getPetQrToken(pet));
  const status = pet.isArchived
    ? "archived"
    : hasQrToken
      ? "active"
      : "unavailable";
  const speciesLabel = getSpeciesLabel(pet.species, t);

  return (
    <Link
      aria-label={`${pet.name} — ${t("petDetails")}`}
      className={`group overflow-hidden rounded-card border border-border bg-white transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        pet.isArchived ? "opacity-60 grayscale" : ""
      }`}
      to={`/pets/${encodeURIComponent(pet.id)}`}
    >
      <div className="aspect-[16/10] overflow-hidden bg-primary-soft">
        {!imageUnavailable && pet.photoId ? (
          <img
            alt={t("petPhotoAlt").replace("{name}", pet.name)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            loading="lazy"
            onError={() => setImageUnavailable(true)}
            src={getPublicPetPhotoUrl(pet.photoId)}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-primary/55">
            <PawPrint aria-hidden size={42} strokeWidth={1.5} />
          </div>
        )}
      </div>
      <div className="flex min-h-[112px] items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <h2 className="m-0 truncate text-lg font-bold text-ink">{pet.name}</h2>
          <p className="mb-0 mt-1 truncate text-sm text-muted">
            {speciesLabel}{pet.breed ? ` · ${pet.breed}` : ""}
          </p>
        </div>
        <StatusBadge className="shrink-0" status={status} />
      </div>
    </Link>
  );
}

export function PetsDashboard() {
  const { t } = useI18n();
  const [showArchived, setShowArchived] = useState(false);
  const { data: pets, isPending, isError, refetch } = useQuery({
    queryKey: ["pets"],
    queryFn: getPets,
  });

  if (isPending) return <main className="mx-auto max-w-6xl px-5 py-12 md:px-8"><LoadingState /></main>;
  if (isError) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <ErrorState onRetry={() => void refetch()} />
      </main>
    );
  }

  const activePets = pets.filter((pet) => !pet.isArchived);
  const archivedPets = pets.filter((pet) => pet.isArchived);

  return (
    <main className="mx-auto max-w-6xl px-5 pb-12 pt-7 md:px-8 md:pb-16 md:pt-10">
      <div className="mb-7 flex items-center justify-between gap-4">
        <div>
          <h1 className="m-0 text-3xl font-bold tracking-tight text-ink">{t("myPets")}</h1>
          <p className="mb-0 mt-2 text-sm text-muted">{t("myPetsDescription")}</p>
        </div>
        <Button asChild className="shrink-0">
          <Link to="/pets/novo">
            <Plus aria-hidden size={18} />
            <span className="hidden sm:inline">{t("addPet")}</span>
            <span className="sm:hidden">{t("addPetShort")}</span>
          </Link>
        </Button>
      </div>

      {activePets.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {activePets.map((pet) => <PetCard key={pet.id} pet={pet} />)}
        </div>
      ) : (
        <div className="rounded-card border border-border bg-white px-6 py-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary">
            <PawPrint aria-hidden size={27} />
          </div>
          <h2 className="m-0 text-lg font-bold text-ink">
            {t(archivedPets.length ? "noActivePets" : "registerFirstPet")}
          </h2>
          <p className="mb-0 mt-2 text-sm text-muted">
            {t(archivedPets.length ? "noActivePetsDescription" : "emptyPetsDescription")}
          </p>
          <Button asChild className="mt-5">
            <Link to="/pets/novo"><Plus aria-hidden size={18} />{t("addPet")}</Link>
          </Button>
        </div>
      )}

      {archivedPets.length > 0 && (
        <section className="mt-10 border-t border-border pt-5">
          <button
            aria-controls="archived-pets-list"
            aria-expanded={showArchived}
            className="flex w-full items-center justify-between py-2 text-left text-sm font-semibold text-muted hover:text-ink"
            onClick={() => setShowArchived((visible) => !visible)}
            type="button"
          >
            <span>{t("archivedPets").replace("{count}", String(archivedPets.length))}</span>
            <span aria-hidden className={`text-lg transition-transform ${showArchived ? "rotate-90" : ""}`}>›</span>
          </button>
          {showArchived && (
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" id="archived-pets-list">
              {archivedPets.map((pet) => <PetCard key={pet.id} pet={pet} />)}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
