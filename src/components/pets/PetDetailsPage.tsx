import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Archive,
  Download,
  ExternalLink,
  MapPin,
  PawPrint,
  QrCode,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import L from "leaflet";
import QRCode from "qrcode";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import { Link, useNavigate, useParams } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import { useI18n } from "../../i18n";
import {
  archivePet,
  getPet,
  getPetQrToken,
  getPetScans,
  markPetFound,
  markPetLost,
  revokePetQr,
  type PetDetails,
  type PetScan,
} from "../../lib/pets";
import { getPublicPetPhotoUrl } from "../../lib/public-pets";
import { ErrorState, LoadingState } from "../shared/FeedbackStates";
import { StatusBadge } from "../ui/badge";
import { Button } from "../ui/button";

function isMappableScan(scan: PetScan): scan is PetScan & {
  latitude: number;
  longitude: number;
} {
  return (
    typeof scan.latitude === "number" &&
    Number.isFinite(scan.latitude) &&
    typeof scan.longitude === "number" &&
    Number.isFinite(scan.longitude)
  );
}

function FitScanBounds({
  locations,
}: {
  locations: Array<{ latitude: number; longitude: number }>;
}) {
  const map = useMap();

  useEffect(() => {
    const bounds = L.latLngBounds(
      locations.map(({ latitude, longitude }) => [latitude, longitude]),
    );
    map.fitBounds(bounds, { padding: [32, 32], maxZoom: 13 });
  }, [locations, map]);

  return null;
}

function ScanMap({ scans }: { scans: PetScan[] }) {
  const { language, t } = useI18n();
  const locations = useMemo(() => scans.filter(isMappableScan), [scans]);
  const center: [number, number] = locations.length
    ? [locations[0].latitude, locations[0].longitude]
    : [0, 0];
  if (!locations.length) return null;

  return (
    <div className="mt-4 h-64 overflow-hidden rounded-control border border-border">
      <MapContainer
        center={center}
        className="h-full w-full"
        scrollWheelZoom={false}
        zoom={locations.length === 1 ? 13 : 4}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
          <FitScanBounds locations={locations} />
        {locations.map((scan) => (
          <CircleMarker
            center={[scan.latitude, scan.longitude]}
            key={scan.id}
            pathOptions={{ color: "#1D4ED8", fillColor: "#2563EB", fillOpacity: 0.9 }}
            radius={8}
          >
            <Popup>
              {new Intl.DateTimeFormat(language === "pt" ? "pt-BR" : "en", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(scan.createdAt))}
              <br />
              {scan.latitude.toFixed(5)}, {scan.longitude.toFixed(5)}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <p className="sr-only">{t("petScanMap")}</p>
    </div>
  );
}

function ScanHistory({ scans }: { scans: PetScan[] }) {
  const { language, t } = useI18n();
  const recentScans = [...scans].sort(
    (first, second) =>
      new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
  );
  const locations = recentScans.filter(isMappableScan);

  if (!recentScans.length) {
    return (
      <div className="rounded-control bg-canvas px-4 py-8 text-center">
        <QrCode aria-hidden className="mx-auto text-muted" size={26} />
        <p className="mb-0 mt-3 text-sm text-muted">{t("petScansEmpty")}</p>
      </div>
    );
  }

  return (
    <>
      <div className="max-h-32 overflow-y-auto">
        <ul className="m-0 divide-y divide-border p-0">
          {recentScans.map((scan) => (
            <li className="flex min-h-16 items-start gap-3 py-3" key={scan.id}>
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                <MapPin aria-hidden size={16} />
              </span>
              <div className="min-w-0">
                <p className="m-0 truncate text-sm font-semibold text-ink">
                  {new Intl.DateTimeFormat(language === "pt" ? "pt-BR" : "en", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(scan.createdAt))}
                </p>
                {isMappableScan(scan) ? (
                  <p className="mb-0 mt-1 truncate text-xs text-muted">
                    {scan.latitude.toFixed(5)}, {scan.longitude.toFixed(5)}
                  </p>
                ) : (
                  <p className="mb-0 mt-1 truncate text-xs text-muted">{t("petScanLocationDenied")}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
      {locations.length > 0 && <ScanMap scans={recentScans} />}
      <p className="mb-0 mt-2 text-right text-xs text-muted">{t("petMapAttribution")}</p>
    </>
  );
}

function QrCard({
  pet,
  token,
  onRevoke,
  isRevoking,
}: {
  pet: PetDetails;
  token: string | undefined;
  onRevoke: () => void;
  isRevoking: boolean;
}) {
  const { t } = useI18n();
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrError, setQrError] = useState(false);
  const publicUrl = token
    ? `${window.location.origin}/p/${encodeURIComponent(token)}`
    : "";

  useEffect(() => {
    let active = true;
    if (!publicUrl) {
      setQrDataUrl("");
      setQrError(false);
      return () => {
        active = false;
      };
    }

    void QRCode.toDataURL(publicUrl, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 320,
      color: { dark: "#111318", light: "#FFFFFF" },
    }).then((dataUrl) => {
      if (active) {
        setQrDataUrl(dataUrl);
        setQrError(false);
      }
    }).catch((error: unknown) => {
      if (active) setQrError(true);
      console.error("Unable to generate the pet QR code.", error);
    });

    return () => {
      active = false;
    };
  }, [publicUrl]);

  const downloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${pet.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr.png`;
    link.click();
  };

  return (
    <section className="rounded-card border border-border bg-white p-5 shadow-sm sm:p-6">
      <h2 className="m-0 text-lg font-bold text-ink">{t("petQrTitle")}</h2>
      {token && qrDataUrl ? (
        <div className="mt-4 flex flex-col items-center rounded-control border border-border bg-white p-4">
          <img
            alt={t("petQrAlt").replace("{name}", pet.name)}
            className="h-56 w-56 max-w-full object-contain"
            id="pet-qr-print"
            src={qrDataUrl}
          />
          <p className="mb-0 mt-2 text-xs text-muted">{t("petQrScanHint")}</p>
        </div>
      ) : (
        <div className="mt-4 flex h-64 items-center justify-center rounded-control bg-canvas text-sm text-muted">
          {token ? (qrError ? t("petQrGenerationError") : t("loading")) : t("petQrUnavailable")}
        </div>
      )}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button disabled={!qrDataUrl} onClick={downloadQr} variant="outline">
          <Download aria-hidden size={17} />
          {t("petQrDownload")}
        </Button>
        <Button
          disabled={!qrDataUrl}
          onClick={() => window.print()}
          variant="outline"
        >
          <QrCode aria-hidden size={17} />
          {t("petQrPrint")}
        </Button>
      </div>
      <Link
        className={`mt-3 flex min-h-11 items-center justify-center gap-2 rounded-control border border-border-strong px-4 text-sm font-semibold text-ink transition hover:bg-canvas ${
          token ? "" : "pointer-events-none opacity-50"
        }`}
        rel="noreferrer"
        target="_blank"
        to={token ? `/p/${encodeURIComponent(token)}` : "#"}
      >
        <ExternalLink aria-hidden size={17} />
        {t("petViewPublicPage")}
      </Link>
      <Button
        className="mt-3 w-full"
        disabled={isRevoking || pet.isArchived}
        onClick={onRevoke}
        variant="outline"
      >
        <RefreshCw aria-hidden size={17} />
        {t("petQrRevoke")}
      </Button>
    </section>
  );
}

export function PetDetailsPage() {
  const { id = "" } = useParams();
  const { language, t } = useI18n();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [lastSeenLocation, setLastSeenLocation] = useState("");
  const [newPublicToken, setNewPublicToken] = useState<string>();
  const [actionError, setActionError] = useState("");
  const petQuery = useQuery({
    queryKey: ["pet", id],
    queryFn: () => getPet(id),
    enabled: Boolean(id),
  });
  const scansQuery = useQuery({
    queryKey: ["pet-scans", id],
    queryFn: () => getPetScans(id),
    enabled: Boolean(id),
  });

  const refreshPet = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["pet", id] }),
      queryClient.invalidateQueries({ queryKey: ["pets"] }),
      queryClient.invalidateQueries({ queryKey: ["public", "lost-pets"] }),
    ]);
  };
  const revokeMutation = useMutation({
    mutationFn: () => revokePetQr(id),
    onSuccess: async (token) => {
      setNewPublicToken(token);
      queryClient.setQueryData<PetDetails>(["pet", id], (pet) =>
        pet
          ? {
              ...pet,
              publicToken: token,
              qrCode: { ...pet.qrCode, code: token, active: true },
            }
          : pet,
      );
      setActionError("");
      await refreshPet();
    },
    onError: () => setActionError(t("petActionError")),
  });
  const lostMutation = useMutation({
    mutationFn: () => markPetLost(id, lastSeenLocation.trim() || undefined),
    onSuccess: async () => {
      setLastSeenLocation("");
      setActionError("");
      await refreshPet();
    },
    onError: () => setActionError(t("petActionError")),
  });
  const foundMutation = useMutation({
    mutationFn: () => markPetFound(id),
    onSuccess: async () => {
      setActionError("");
      await refreshPet();
    },
    onError: () => setActionError(t("petActionError")),
  });
  const archiveMutation = useMutation({
    mutationFn: () => archivePet(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["pets"] });
      navigate("/meus-pets");
    },
    onError: () => setActionError(t("petActionError")),
  });

  if (petQuery.isPending) {
    return <main className="mx-auto max-w-6xl px-5 py-12 md:px-8"><LoadingState /></main>;
  }
  if (petQuery.isError || !petQuery.data) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <ErrorState onRetry={() => void petQuery.refetch()} />
      </main>
    );
  }

  const pet = petQuery.data;
  const token = newPublicToken ?? getPetQrToken(pet);
  const isLost = Boolean(pet.lostSince);
  const hasCoordinates = (scansQuery.data ?? []).filter(isMappableScan);
  const photoUrl = pet.photoId ? getPublicPetPhotoUrl(pet.photoId) : pet.photoUrl;
  const confirmRevoke = () => {
    if (window.confirm(t("petQrRevokeConfirm"))) {
      setActionError("");
      revokeMutation.mutate();
    }
  };
  const confirmArchive = () => {
    if (window.confirm(t("petArchiveConfirm"))) {
      setActionError("");
      archiveMutation.mutate();
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-5 pb-12 pt-7 md:px-8 md:pb-16 md:pt-10">
      <Link className="text-sm font-semibold text-primary hover:text-primary-hover" to="/meus-pets">
        ← {t("myPets")}
      </Link>
      <header className="mb-6 mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-soft text-primary">
            {photoUrl ? (
              <img alt="" className="h-full w-full object-cover" src={photoUrl} />
            ) : (
              <PawPrint aria-hidden size={22} />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="m-0 text-3xl font-bold tracking-tight text-ink">{pet.name}</h1>
              <StatusBadge status={isLost ? "lost" : pet.isArchived ? "archived" : token ? "active" : "unavailable"} />
            </div>
            <p className="mb-0 mt-1 text-sm text-muted">
              {t(pet.species)}{pet.breed ? ` · ${pet.breed}` : ""}
            </p>
          </div>
        </div>
        <Button asChild className="w-full sm:w-auto" variant="outline">
          <Link to={`/pets/${encodeURIComponent(pet.id)}/editar`}>{t("editPet")}</Link>
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
        <section className="rounded-card border border-border bg-white p-5 shadow-sm sm:p-6 lg:col-start-2 lg:row-start-1">
          <div className="flex items-start gap-3">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isLost ? "bg-danger/10 text-danger" : "bg-primary-soft text-primary"}`}>
              <ShieldAlert aria-hidden size={20} />
            </span>
            <div>
              <h2 className="m-0 text-lg font-bold text-ink">{t("petStatusTitle")}</h2>
              <p className="mb-0 mt-1 text-sm text-muted">{t(isLost ? "petLostDescription" : "petSafeDescription")}</p>
            </div>
          </div>
          {isLost ? (
            <div className="mt-4 rounded-control border border-danger/15 bg-danger/5 p-4">
              <p className="m-0 text-sm font-semibold text-danger">
                {t("lostSinceDate").replace("{date}", new Intl.DateTimeFormat(language === "pt" ? "pt-BR" : "en", { dateStyle: "medium" }).format(new Date(pet.lostSince!)))}
              </p>
              {pet.lastSeenLocation && (
                <p className="mb-0 mt-2 text-sm text-ink">
                  {t("lastSeenLocation").replace("{location}", pet.lastSeenLocation)}
                </p>
              )}
              <Button
                className="mt-4 w-full bg-green-600 text-white hover:bg-green-700"
                disabled={foundMutation.isPending}
                onClick={() => foundMutation.mutate()}
              >
                {t("petMarkFound")}
              </Button>
            </div>
          ) : (
            <div className="mt-4">
              <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="last-seen-location">
                {t("petLastSeenOptional")}
              </label>
              <input
                className="h-11 w-full rounded-control border border-border-strong bg-white px-3 text-sm text-ink outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
                id="last-seen-location"
                maxLength={200}
                onChange={(event) => setLastSeenLocation(event.target.value)}
                placeholder={t("petLastSeenPlaceholder")}
                value={lastSeenLocation}
              />
              <Button
                className="mt-3 w-full bg-danger text-white hover:bg-red-700"
                disabled={lostMutation.isPending}
                onClick={() => lostMutation.mutate()}
              >
                <ShieldAlert aria-hidden size={17} />
                {t("petMarkLost")}
              </Button>
            </div>
          )}
        </section>

        <section className="rounded-card border border-border bg-white p-5 shadow-sm sm:p-6 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="aspect-[16/10] overflow-hidden rounded-control bg-primary-soft">
            {photoUrl ? (
              <img alt={t("petPhotoAlt").replace("{name}", pet.name)} className="h-full w-full object-cover" src={photoUrl} />
            ) : (
              <div className="flex h-full items-center justify-center text-primary/55">
                <PawPrint aria-hidden size={48} strokeWidth={1.5} />
              </div>
            )}
          </div>
          <div className="mt-5">
            <QrCard
              isRevoking={revokeMutation.isPending}
              onRevoke={confirmRevoke}
              pet={pet}
              token={token}
            />
          </div>
        </section>

        <section className="rounded-card border border-border bg-white p-5 shadow-sm sm:p-6 lg:col-start-2 lg:row-start-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="m-0 text-lg font-bold text-ink">{t("petScanHistory")}</h2>
              <p className="mb-0 mt-1 text-sm text-muted">{t("petScanCount").replace("{count}", String(scansQuery.data?.length ?? 0))}</p>
            </div>
            <QrCode aria-hidden className="shrink-0 text-primary" size={22} />
          </div>
          {scansQuery.isPending ? (
            <LoadingState />
          ) : scansQuery.isError ? (
            <ErrorState message={t("petScansLoadError")} onRetry={() => void scansQuery.refetch()} />
          ) : (
            <>
              <ScanHistory scans={scansQuery.data} />
              {hasCoordinates.length > 0 && (
                <p className="mb-0 mt-3 text-xs text-muted">
                  {t("petMapPinCount").replace("{count}", String(hasCoordinates.length))}
                </p>
              )}
            </>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-card border border-danger/20 bg-red-50 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Archive aria-hidden className="mt-0.5 shrink-0 text-danger" size={21} />
          <div className="min-w-0">
            <h2 className="m-0 text-lg font-bold text-ink">{t("petDangerZone")}</h2>
            <p className="mb-4 mt-1 text-sm leading-6 text-muted">{t("petArchiveDescription")}</p>
            <Button
              className="bg-danger text-white hover:bg-red-700"
              disabled={archiveMutation.isPending || pet.isArchived}
              onClick={confirmArchive}
              variant="default"
            >
              <Archive aria-hidden size={17} />
              {t(pet.isArchived ? "petAlreadyArchived" : "petArchive")}
            </Button>
          </div>
        </div>
      </section>

      {actionError && (
        <p className="mt-4 rounded-control border border-danger/20 bg-danger/5 p-3 text-sm text-danger" role="alert">
          {actionError}
        </p>
      )}
    </main>
  );
}
