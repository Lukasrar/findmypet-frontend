import { useQuery } from "@tanstack/react-query";
import { MapPin, PawPrint } from "lucide-react";
import { useState } from "react";
import { useI18n } from "../../i18n";
import {
  getPublicLostPets,
  getPublicPetPhotoUrl,
  type PublicLostPet,
} from "../../lib/public-pets";
import { EmptyState, ErrorState, LoadingState } from "../shared/FeedbackStates";
import { WhatsAppButton } from "../shared/WhatsAppButton";

function LostPetCard({ pet }: { pet: PublicLostPet }) {
  const { language, t } = useI18n();
  const [imageUnavailable, setImageUnavailable] = useState(!pet.photoId);
  const lostDate = new Intl.DateTimeFormat(
    language === "pt" ? "pt-BR" : "en-US",
    { day: "numeric", month: "long", year: "numeric" },
  ).format(new Date(pet.lostSince));

  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-red-200 bg-white shadow-sm">
      <div className="aspect-[4/3] overflow-hidden bg-primary-soft">
        {!imageUnavailable && pet.photoId ? (
          <img
            alt={t("petPhotoAlt").replace("{name}", pet.name)}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={() => setImageUnavailable(true)}
            src={getPublicPetPhotoUrl(pet.photoId)}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-primary/55">
            <PawPrint aria-hidden size={48} strokeWidth={1.5} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="m-0 truncate text-xl font-bold text-ink">{pet.name}</h2>
        <p className="mb-0 mt-2 flex items-center gap-1.5 text-sm text-muted">
          <MapPin aria-hidden className="shrink-0" size={16} />
          <span>
            {t(pet.species)} · {pet.city}
          </span>
        </p>
        {pet.lastSeenLocation && (
          <p className="mb-0 mt-3 text-sm text-muted">
            {t("lastSeenLocation").replace("{location}", pet.lastSeenLocation)}
          </p>
        )}
        <p className="mb-5 mt-3 text-sm font-semibold text-danger">
          {t("lostSinceDate").replace("{date}", lostDate)}
        </p>
        <div className="mt-auto">
          <WhatsAppButton
            message={t("lostPetsContactMessage").replace("{name}", pet.name)}
            phone={pet.owner.phoneNumber}
          />
        </div>
      </div>
    </article>
  );
}

export function LostPetsPage() {
  const { t } = useI18n();
  const { data, isError, isPending, refetch } = useQuery({
    queryKey: ["public", "lost-pets"],
    queryFn: getPublicLostPets,
    staleTime: 60_000,
  });

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-14">
      <header className="mb-8">
        <h1 className="m-0 flex items-center gap-3 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
          <span aria-hidden className="text-[30px] leading-none">
            🚨
          </span>
          {t("lostPets")}
        </h1>
        <p className="mb-0 mt-3 text-base leading-7 text-muted">
          {t("lostPetsSubtitle")}
        </p>
      </header>

      {isPending ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyState description={t("lostPetsEmpty")} />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[...data]
            .sort(
              (first, second) =>
                Date.parse(second.lostSince) - Date.parse(first.lostSince),
            )
            .map((pet, index) => (
              <LostPetCard
                key={`${pet.photoId ?? pet.name}-${pet.lostSince}-${index}`}
                pet={pet}
              />
            ))}
        </div>
      )}
    </main>
  );
}
