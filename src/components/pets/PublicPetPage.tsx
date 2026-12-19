import { useQuery } from "@tanstack/react-query";
import { MapPin, PawPrint } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useI18n } from "../../i18n";
import {
  getPublicPet,
  getPublicPetPhotoUrl,
  registerPublicPetScan,
  type PublicPetScanLocation,
  type PublicPetDetails,
} from "../../lib/public-pets";
import { Logo } from "../brand/Logo";
import { LoadingState } from "../shared/FeedbackStates";
import { WhatsAppButton } from "../shared/WhatsAppButton";
import { Button } from "../ui/button";

function formatDate(value: string, language: "en" | "pt") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat(language === "pt" ? "pt-BR" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function PetPhoto({ pet }: { pet: PublicPetDetails }) {
  const { t } = useI18n();
  const [unavailable, setUnavailable] = useState(!pet.photoId);

  return (
    <div className="aspect-[4/3] overflow-hidden rounded-card bg-primary-soft sm:aspect-square">
      {!unavailable && pet.photoId ? (
        <img
          alt={t("petPhotoAlt").replace("{name}", pet.name)}
          className="h-full w-full object-cover"
          onError={() => setUnavailable(true)}
          src={getPublicPetPhotoUrl(pet.photoId)}
        />
      ) : (
        <div className="flex h-full items-center justify-center text-primary/55">
          <PawPrint aria-hidden size={64} strokeWidth={1.5} />
        </div>
      )}
    </div>
  );
}

function PetDetails({ pet }: { pet: PublicPetDetails }) {
  const { language, t } = useI18n();
  const lostDate = pet.lostSince ? formatDate(pet.lostSince, language) : null;
  const lastSeenDate = pet.lastSeenAt
    ? formatDate(pet.lastSeenAt, language)
    : null;

  return (
    <>
      {pet.description && (
        <section className="rounded-card border border-primary/15 bg-primary-soft/60 p-5">
          <h2 className="m-0 text-sm font-bold uppercase tracking-wide text-primary">
            {t("petNotes")}
          </h2>
          <p className="mb-0 mt-2 whitespace-pre-wrap text-base leading-7 text-ink">
            {pet.description}
          </p>
        </section>
      )}

      {pet.reward != null && (
        <section className="rounded-card border border-amber-200 bg-amber-50 p-5">
          <h2 className="m-0 text-sm font-bold uppercase tracking-wide text-amber-800">
            {t("publicPetReward")}
          </h2>
          <p className="mb-0 mt-1 text-2xl font-extrabold text-amber-900">
            {new Intl.NumberFormat(
              language === "pt" ? "pt-BR" : "en-US",
            ).format(pet.reward)}
          </p>
        </section>
      )}

      <dl className="m-0 grid grid-cols-2 gap-3">
        {pet.sex && (
          <div className="rounded-control bg-white p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t("petSex")}
            </dt>
            <dd className="mb-0 mt-1 font-semibold text-ink">
              {pet.sex === "M" ? t("petMale") : t("petFemale")}
            </dd>
          </div>
        )}
        {lostDate && (
          <div className="rounded-control bg-white p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t("publicLostSince")}
            </dt>
            <dd className="mb-0 mt-1 font-semibold text-ink">{lostDate}</dd>
          </div>
        )}
        {pet.lastSeenLocation && (
          <div className="col-span-2 rounded-control bg-white p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t("lastSeenLocationLabel")}
            </dt>
            <dd className="mb-0 mt-1 flex items-start gap-2 font-semibold text-ink">
              <MapPin
                aria-hidden
                className="mt-0.5 shrink-0 text-primary"
                size={18}
              />
              <span>
                {pet.lastSeenLocation}
                {lastSeenDate && (
                  <span className="font-normal text-muted">
                    {" "}
                    · {lastSeenDate}
                  </span>
                )}
              </span>
            </dd>
          </div>
        )}
      </dl>

      <section className="rounded-card border border-border bg-white p-5">
        <h2 className="m-0 text-xs font-bold uppercase tracking-wide text-muted">
          {t("petTutor")}
        </h2>
        <p className="mb-0 mt-2 text-lg font-bold text-ink">{pet.owner.name}</p>
        <p className="mb-0 mt-1 text-sm text-muted">{pet.owner.city}</p>
      </section>
    </>
  );
}

function UnavailablePet() {
  const { t } = useI18n();

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-5 py-12 text-center">
      <PawPrint
        aria-hidden
        className="text-muted"
        size={40}
        strokeWidth={1.5}
      />
      <h1 className="mb-0 mt-5 text-2xl font-bold text-ink">
        {t("publicPetUnavailable")}
      </h1>
      <p className="mb-0 mt-2 text-base leading-7 text-muted">
        {t("publicPetUnavailableDescription")}
      </p>
      <Button asChild className="mt-6">
        <Link to="/">{t("publicPetHome")}</Link>
      </Button>
    </main>
  );
}

export function PublicPetPage() {
  const { code = "" } = useParams();
  const { language, t } = useI18n();
  const scanStartedForCode = useRef<string | null>(null);
  const [scanError, setScanError] = useState(false);
  const {
    data: pet,
    isError,
    isPending,
  } = useQuery({
    queryKey: ["public", "pet", code],
    queryFn: () => getPublicPet(code),
    enabled: code.length > 0,
    retry: false,
  });

  useEffect(() => {
    if (!code || scanStartedForCode.current === code) return;
    scanStartedForCode.current = code;

    const requestScan = async () => {
      let location: PublicPetScanLocation | undefined;

      if (navigator.geolocation) {
        try {
          location = await new Promise<PublicPetScanLocation>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
              ({ coords }) => resolve({
                latitude: coords.latitude,
                longitude: coords.longitude,
              }),
              reject,
              { enableHighAccuracy: false, maximumAge: 0, timeout: 10000 },
            );
          });
        } catch {
          // A denied or unavailable location must not prevent scan registration.
        }
      }

      try {
        await registerPublicPetScan(code, location);
      } catch {
        if (scanStartedForCode.current === code) setScanError(true);
      }
    };

    void requestScan();
  }, [code]);

  if (isPending) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        <LoadingState />
      </main>
    );
  }

  if (isError || !pet) return <UnavailablePet />;

  const isLost = pet.lostSince != null;
  const lostDate = pet.lostSince ? formatDate(pet.lostSince, language) : null;
  const petSummary = [t(pet.species), pet.breed, pet.color]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <main className="mx-auto max-w-6xl px-5 pb-32 pt-5 md:px-8 md:pb-36 md:pt-8">
        {scanError && (
          <p
            className="mb-4 rounded-control border border-danger/20 bg-danger/5 p-3 text-sm text-danger"
            role="status"
          >
            {t("publicPetScanError")}
          </p>
        )}
        <section
          aria-label={
            isLost ? t("publicPetLostStatus") : t("publicPetFoundStatus")
          }
          className={
            isLost
              ? "rounded-card bg-danger px-5 py-4 text-white shadow-sm"
              : "rounded-card bg-primary-soft px-5 py-4 text-ink"
          }
        >
          <h1 className="m-0 text-lg font-extrabold leading-snug md:text-xl">
            {isLost
              ? `🚨 ${t("publicPetLostTitle").replace("{name}", pet.name)}`
              : t("publicPetFoundTitle").replace("{name}", pet.name)}
          </h1>
          {isLost && (pet.lastSeenLocation || lostDate) && (
            <p className="mb-0 mt-1 text-sm font-medium leading-6 text-white/95">
              {[
                pet.lastSeenLocation
                  ? t("lastSeenLocation").replace(
                      "{location}",
                      pet.lastSeenLocation,
                    )
                  : null,
                lostDate
                  ? t("lostSinceDate").replace("{date}", lostDate)
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </section>

        <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-start md:gap-8">
          <div>
            <PetPhoto pet={pet} />
            <h2 className="mb-0 mt-4 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
              {pet.name}
            </h2>
            {petSummary && (
              <p className="mb-0 mt-2 text-base font-medium text-muted">
                {petSummary}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <PetDetails pet={pet} />
          </div>
        </div>

        <footer className="mt-10 flex flex-col items-center gap-2 border-t border-border pt-5 text-center sm:flex-row sm:justify-center sm:gap-3">
          <Logo className="text-lg" />
          <span className="hidden text-muted sm:inline" aria-hidden>
            ·
          </span>
          <Link
            className="text-sm font-medium text-muted hover:text-primary"
            to="/"
          >
            {t("publicPetDiscover")}
          </Link>
        </footer>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto max-w-6xl">
          <WhatsAppButton
            className="h-14 text-base shadow-lg"
            message={t("publicPetWhatsAppMessage").replace("{name}", pet.name)}
            phone={pet.owner.phoneNumber}
          />
        </div>
      </div>
    </>
  );
}
