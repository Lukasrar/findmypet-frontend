import {
  ArrowRight,
  BellRing,
  Check,
  Heart,
  LockKeyhole,
  MapPin,
  PawPrint,
  QrCode,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../../i18n";
import { getPublicLostPets, getPublicPetPhotoUrl, type PublicLostPet } from "../../lib/public-pets";
import { LanguageSelector } from "../shared/LanguageSelector";
import { Button } from "../ui/button";

function PhonePreview() {
  const { t } = useI18n();

  return (
    <div className="relative mx-auto w-full max-w-[410px] px-5 pb-8 pt-5 sm:px-8">
      <div aria-hidden className="absolute inset-x-7 bottom-4 top-4 rounded-full bg-primary-soft/80 blur-2xl" />
      <div className="absolute right-2 top-14 z-20 hidden items-center gap-2 rounded-card border border-border bg-white px-3 py-2.5 text-xs font-semibold text-ink shadow-lg sm:flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-50 text-green-600">
          <BellRing aria-hidden size={16} />
        </span>
        {t("landingNotification")}
      </div>
      <div className="absolute bottom-16 left-0 z-20 hidden items-center gap-2 rounded-card border border-border bg-white px-3 py-2.5 text-xs font-semibold text-ink shadow-lg sm:flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-primary">
          <MapPin aria-hidden size={16} />
        </span>
        {t("landingLocation")}
      </div>

      <div className="relative z-10 mx-auto w-[min(100%,270px)] rotate-[-3deg] rounded-[36px] border-[7px] border-graphite bg-graphite p-1.5 shadow-2xl">
        <div className="overflow-hidden rounded-[27px] bg-white">
          <div className="flex h-7 items-center justify-center bg-white">
            <div className="h-1.5 w-14 rounded-full bg-graphite" />
          </div>
          <div className="px-4 pb-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-extrabold tracking-tight">
                <span className="text-primary">fynd</span><span className="text-ink">mypet</span>
              </span>
              <span className="rounded-full bg-primary-soft px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-primary">
                {t("landingPreviewBadge")}
              </span>
            </div>
            <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blue-100 via-primary-soft to-sky-50">
              <div aria-hidden className="absolute -right-7 -top-8 h-28 w-28 rounded-full bg-white/60" />
              <PawPrint aria-hidden className="relative text-primary/75" size={62} strokeWidth={1.4} />
              <div className="absolute bottom-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-semibold text-muted">
                {t("landingIllustrative")}
              </div>
            </div>
            <p className="mb-0 mt-3 text-lg font-bold text-ink">{t("landingDemoPetName")}</p>
            <p className="mb-3 mt-0.5 text-xs text-muted">{t("landingDemoPetDescription")}</p>
            <div className="flex h-10 items-center justify-center gap-2 rounded-control bg-whatsapp text-xs font-bold text-white">
              <Check aria-hidden size={15} />
              {t("landingDemoContact")}
            </div>
            <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-muted">
              <LockKeyhole aria-hidden size={12} />
              {t("landingPrivacyNote")}
            </div>
          </div>
          <div className="mx-auto mb-2 h-1 w-20 rounded-full bg-graphite/20" />
        </div>
      </div>
      <div className="relative mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border border-white bg-white/90 px-3.5 py-2 text-xs font-semibold text-muted shadow-sm">
        <QrCode aria-hidden className="text-primary" size={16} />
        {t("landingPhoneCaption")}
      </div>
    </div>
  );
}

function HowItWorks() {
  const { t } = useI18n();
  const steps = [
    { title: "landingStepOneTitle", description: "landingStepOneDescription", icon: PawPrint },
    { title: "landingStepTwoTitle", description: "landingStepTwoDescription", icon: QrCode },
    { title: "landingStepThreeTitle", description: "landingStepThreeDescription", icon: BellRing },
  ] as const;

  return (
    <section className="bg-white py-16 md:py-20" id="como-funciona">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center md:mb-12">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-primary">{t("landingHowEyebrow")}</p>
          <h2 className="m-0 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">{t("landingHowTitle")}</h2>
          <p className="mb-0 mt-3 text-base leading-7 text-muted">{t("landingHowDescription")}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3 md:gap-5">
          {steps.map(({ title, description, icon: Icon }, index) => (
            <article className="relative rounded-card border border-primary/10 bg-primary-soft/70 p-6 md:p-7" key={title}>
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-primary shadow-sm">
                <Icon aria-hidden size={23} />
              </span>
              <span className="absolute right-5 top-5 text-sm font-bold text-primary/60">0{index + 1}</span>
              <h3 className="m-0 text-lg font-bold text-ink">{t(title)}</h3>
              <p className="mb-0 mt-2 text-sm leading-6 text-muted">{t(description)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Benefits() {
  const { t } = useI18n();
  const benefits = [
    { title: "landingBenefitAlertTitle", description: "landingBenefitAlertDescription", icon: BellRing },
    { title: "landingBenefitLocationTitle", description: "landingBenefitLocationDescription", icon: MapPin },
    { title: "landingBenefitQrTitle", description: "landingBenefitQrDescription", icon: RefreshCw },
    { title: "landingBenefitPrivacyTitle", description: "landingBenefitPrivacyDescription", icon: ShieldCheck },
  ] as const;

  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="mb-9 max-w-2xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-primary">{t("landingBenefitsEyebrow")}</p>
          <h2 className="m-0 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">{t("landingBenefitsTitle")}</h2>
          <p className="mb-0 mt-3 text-base leading-7 text-muted">{t("landingBenefitsDescription")}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {benefits.map(({ title, description, icon: Icon }) => (
            <article className="flex gap-4 rounded-card border border-border bg-white p-5 sm:p-6" key={title}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Icon aria-hidden size={21} />
              </span>
              <div>
                <h3 className="m-0 text-base font-bold text-ink">{t(title)}</h3>
                <p className="mb-0 mt-1.5 text-sm leading-6 text-muted">{t(description)}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function LostPetCard({ pet }: { pet: PublicLostPet }) {
  const { t } = useI18n();
  const [imageUnavailable, setImageUnavailable] = useState(!pet.photoId);

  return (
    <article className="overflow-hidden rounded-card border border-border bg-white shadow-sm">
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
            <PawPrint aria-hidden size={44} strokeWidth={1.5} />
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="m-0 truncate text-lg font-bold text-ink">{pet.name}</h3>
        <p className="mb-0 mt-1 flex items-center gap-1.5 text-sm text-muted">
          <MapPin aria-hidden className="shrink-0" size={15} />
          <span className="truncate">{pet.city}</span>
        </p>
      </div>
    </article>
  );
}

function LostPetsPreview() {
  const { t } = useI18n();
  const { data, isPending, isError } = useQuery({
    queryKey: ["public", "lost-pets"],
    queryFn: getPublicLostPets,
    retry: false,
    staleTime: 60_000,
  });

  if (isPending || isError) return null;

  return (
    <section className="border-y border-border bg-white py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-danger">{t("landingLostEyebrow")}</p>
            <h2 className="m-0 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">{t("landingLostTitle")}</h2>
            <p className="mb-0 mt-3 max-w-2xl text-base leading-7 text-muted">{t("landingLostDescription")}</p>
          </div>
          <Button asChild className="w-full shrink-0 sm:w-auto" variant="outline">
            <Link to="/perdidos">
              {t("viewLostPets")}
              <ArrowRight aria-hidden size={17} />
            </Link>
          </Button>
        </div>
        {data.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.slice(0, 3).map((pet, index) => (
              <LostPetCard key={pet.photoId ?? `${pet.name}-${pet.city}-${index}`} pet={pet} />
            ))}
          </div>
        ) : (
          <div className="rounded-card border border-primary/10 bg-primary-soft/50 px-6 py-10 text-center">
            <Heart aria-hidden className="mx-auto text-primary" size={26} />
            <h3 className="mb-0 mt-3 text-lg font-bold text-ink">{t("landingLostEmptyTitle")}</h3>
            <p className="mb-0 mt-1.5 text-sm text-muted">{t("landingLostEmptyDescription")}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export function LandingPage() {
  const { t } = useI18n();

  return (
    <>
      <main>
        <section className="overflow-hidden bg-canvas">
          <div className="mx-auto grid max-w-6xl items-center gap-6 px-5 pb-12 pt-10 md:grid-cols-[1.05fr_0.95fr] md:px-8 md:pb-20 md:pt-14">
            <div className="relative z-10 text-center md:text-left">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-[0.1em] text-primary shadow-sm">
                <PawPrint aria-hidden size={15} />
                {t("landingEyebrow")}
              </p>
              <h1 className="mx-auto max-w-2xl text-4xl font-extrabold leading-[1.1] tracking-tight text-ink md:mx-0 md:text-6xl">
                {t("landingHeroBefore")}{" "}
                <span className="text-primary">{t("landingHeroHighlight")}</span>
              </h1>
              <p className="mx-auto mb-0 mt-5 max-w-xl text-base leading-7 text-muted md:mx-0 md:text-lg md:leading-8">
                {t("landingHeroDescription")}
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
                <Button asChild className="w-full sm:w-auto">
                  <Link to="/entrar?modo=cadastro">
                    {t("createFreeAccount")}
                    <ArrowRight aria-hidden size={17} />
                  </Link>
                </Button>
                <Button asChild className="w-full sm:w-auto" variant="outline">
                  <Link to="/perdidos">{t("viewLostPets")}</Link>
                </Button>
              </div>
              <p className="mb-0 mt-4 flex items-center justify-center gap-1.5 text-xs font-medium text-muted md:justify-start">
                <Check aria-hidden className="text-primary" size={15} />
                {t("landingFreeNote")}
              </p>
            </div>
            <PhonePreview />
          </div>
        </section>

        <HowItWorks />
        <Benefits />
        <LostPetsPreview />

        <section className="bg-graphite py-14 text-white md:py-16">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 text-center md:flex-row md:justify-between md:px-8 md:text-left">
            <div className="max-w-2xl">
              <p className="mb-2 flex items-center justify-center gap-2 text-sm font-semibold text-blue-200 md:justify-start">
                <Heart aria-hidden size={16} />
                {t("landingFinalEyebrow")}
              </p>
              <h2 className="m-0 text-3xl font-extrabold tracking-tight md:text-4xl">{t("landingFinalTitle")}</h2>
              <p className="mb-0 mt-3 text-sm leading-6 text-white/70 md:text-base">{t("landingFinalDescription")}</p>
            </div>
            <Button asChild className="w-full shrink-0 sm:w-auto">
              <Link to="/entrar?modo=cadastro">
                {t("createFreeAccount")}
                <ArrowRight aria-hidden size={17} />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="bg-[#1E222A] py-8 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 md:flex-row md:items-center md:justify-between md:px-8">
          <div>
            <Link aria-label="fyndmypet - home" className="text-xl font-extrabold tracking-[-0.06em]" to="/">
              <span className="text-primary">fynd</span><span className="text-white">mypet</span>
            </Link>
            <p className="mb-0 mt-2 max-w-sm text-sm leading-6 text-white/60">{t("landingFooterTagline")}</p>
          </div>
          <nav aria-label={t("landingFooterNavigation")} className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-white/75">
            <a className="hover:text-white" href="/#como-funciona">{t("howItWorks")}</a>
            <Link className="hover:text-white" to="/perdidos">{t("lostPets")}</Link>
            <Link className="hover:text-white" to="/entrar">{t("signIn")}</Link>
            <Link className="hover:text-white" to="/entrar?modo=cadastro">{t("createAccount")}</Link>
          </nav>
          <div className="flex items-center gap-4">
            <span className="text-sm text-white/60">{t("landingFooterFree")}</span>
            <LanguageSelector />
          </div>
        </div>
      </footer>
    </>
  );
}
