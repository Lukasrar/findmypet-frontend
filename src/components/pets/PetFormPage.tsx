import axios from "axios";
import { ImagePlus, PawPrint, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent, InputHTMLAttributes, ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useI18n } from "../../i18n";
import {
  createPet,
  getPet,
  updatePet,
  uploadPetPhoto,
  type PetSex,
  type PetSize,
  type PetWriteRequest,
} from "../../lib/pets";
import { getPublicPetPhotoUrl } from "../../lib/public-pets";
import { Button } from "../ui/button";
import { ErrorState, LoadingState } from "../shared/FeedbackStates";

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
const ACCEPTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface PetFormValues {
  name: string;
  species: "dog" | "cat" | "";
  breed: string;
  sex: PetSex | "";
  yearsOld: string;
  size: PetSize | "";
  color: string;
  description: string;
  reward: string;
}

type PetField = keyof PetFormValues;
type PetErrors = Partial<Record<PetField | "photo", string>>;

const EMPTY_VALUES: PetFormValues = {
  name: "",
  species: "",
  breed: "",
  sex: "",
  yearsOld: "",
  size: "",
  color: "",
  description: "",
  reward: "",
};

function getApiError(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (typeof data === "object" && data !== null && "message" in data) {
      const { message } = data;
      if (typeof message === "string") return message;
      if (Array.isArray(message) && message.every((item) => typeof item === "string")) {
        return message.join(" ");
      }
    }
    return error.response?.status
      ? `${fallback} (HTTP ${error.response.status})`
      : fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

function validatePhoto(file: File, messages: { type: string; size: string }) {
  if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) return messages.type;
  if (file.size > MAX_PHOTO_SIZE) return messages.size;
  return "";
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-sm font-semibold text-ink" htmlFor={id}>{label}</label>
      {children}
      {hint && <p className="mb-0 mt-1.5 text-xs leading-5 text-muted">{hint}</p>}
      {error && <p className="mb-0 mt-1.5 text-sm text-danger" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}

const controlClass = "h-11 w-full rounded-control border border-border-strong bg-white px-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15";

function TextInput({
  id,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { id: string; error?: string }) {
  return (
    <input
      aria-describedby={error ? `${id}-error` : undefined}
      aria-invalid={Boolean(error)}
      className={`${controlClass} ${error ? "border-danger focus:border-danger focus:ring-danger/15" : ""}`}
      id={id}
      {...props}
    />
  );
}

function toRequest(values: PetFormValues): PetWriteRequest {
  const request: PetWriteRequest = {
    name: values.name.trim(),
    species: values.species as "dog" | "cat",
    sex: values.sex as PetSex,
    color: values.color.trim(),
  };
  if (values.breed.trim()) request.breed = values.breed.trim();
  if (values.yearsOld !== "") request.yearsOld = Number(values.yearsOld);
  if (values.size) request.size = values.size;
  if (values.description.trim()) request.description = values.description.trim();
  if (values.reward !== "") request.reward = Number(values.reward);
  return request;
}

export function PetFormPage() {
  const { t } = useI18n();
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditing = Boolean(id);
  const petQuery = useQuery({
    queryKey: ["pet", id],
    queryFn: () => getPet(id!),
    enabled: isEditing,
  });
  const [values, setValues] = useState<PetFormValues>(EMPTY_VALUES);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [errors, setErrors] = useState<PetErrors>({});
  const [formError, setFormError] = useState("");
  const [savedPetId, setSavedPetId] = useState<string | null>(null);
  const [existingPhotoUrl, setExistingPhotoUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: async ({ request, petId }: { request: PetWriteRequest; petId?: string }) => {
      const savedPet = petId
        ? await updatePet(petId, request)
        : await createPet(request);
      setSavedPetId(savedPet.id);
      if (photo) await uploadPetPhoto(savedPet.id, photo);
      return savedPet;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["pets"] });
      navigate("/meus-pets");
    },
    onError: (error) => {
      setFormError(getApiError(error, t("petSaveError")));
    },
  });

  useEffect(() => {
    if (!photo) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  useEffect(() => {
    const pet = petQuery.data;
    if (!pet) return;
    setValues({
      name: pet.name,
      species: pet.species,
      breed: pet.breed ?? "",
      sex: pet.sex ?? "",
      yearsOld: pet.yearsOld === undefined ? "" : String(pet.yearsOld),
      size: pet.size ?? "",
      color: pet.color ?? "",
      description: pet.description ?? "",
      reward: pet.reward === undefined ? "" : String(pet.reward),
    });
    setExistingPhotoUrl(
      pet.photoId ? getPublicPetPhotoUrl(pet.photoId) : pet.photoUrl ?? null,
    );
  }, [petQuery.data]);

  if (isEditing && petQuery.isPending) {
    return <main className="mx-auto max-w-3xl px-5 py-12 md:px-8"><LoadingState /></main>;
  }
  if (isEditing && petQuery.isError) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12 md:px-8">
        <ErrorState onRetry={() => void petQuery.refetch()} />
      </main>
    );
  }

  const updateValue = (field: PetField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0] ?? null;
    event.currentTarget.value = "";
    setPhotoError("");
    setErrors((current) => ({ ...current, photo: undefined }));
    if (!file) return;
    const error = validatePhoto(file, { type: t("petPhotoInvalid"), size: t("petPhotoTooLarge") });
    if (error) {
      setPhoto(null);
      setPhotoError(error);
      return;
    }
    setPhoto(file);
    setExistingPhotoUrl(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: PetErrors = {};
    if (!values.name.trim()) nextErrors.name = t("petNameRequired");
    else if (values.name.trim().length < 3 || values.name.trim().length > 50) {
      nextErrors.name = t("petNameLength");
    }
    if (!values.species) nextErrors.species = t("petSpeciesRequired");
    if (!values.sex) nextErrors.sex = t("petSexRequired");
    if (values.yearsOld !== "" && (Number(values.yearsOld) < 0 || Number(values.yearsOld) > 25)) {
      nextErrors.yearsOld = t("petAgeRange");
    }
    if (!values.color.trim()) nextErrors.color = t("petColorRequired");
    else if (values.color.trim().length < 3 || values.color.trim().length > 50) {
      nextErrors.color = t("petColorLength");
    }
    if (values.description.length > 500) nextErrors.description = t("petDescriptionLength");
    if (values.reward !== "" && (Number(values.reward) < 0 || Number(values.reward) > 10000)) {
      nextErrors.reward = t("petRewardRange");
    }
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      setFormError("");
      return;
    }

    setErrors({});
    setFormError("");
    mutation.mutate({
      request: toRequest(values),
      petId: savedPetId ?? id,
    });
  };

  return (
    <main className="mx-auto max-w-3xl px-5 pb-12 pt-7 md:px-8 md:pb-16 md:pt-10">
      <div className="mb-6">
        <Link className="text-sm font-semibold text-primary hover:text-primary-hover" to="/meus-pets">
          ← {t("myPets")}
        </Link>
        <h1 className="mb-0 mt-4 text-3xl font-bold tracking-tight text-ink">
          {t(isEditing ? "editPet" : "registerPet")}
        </h1>
      </div>

      <form className="rounded-card border border-border bg-white p-5 shadow-sm sm:p-8" noValidate onSubmit={handleSubmit}>
        <div className="mb-7">
          <label
            className={`group flex min-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-control border-2 border-dashed bg-canvas text-center transition hover:border-primary hover:bg-primary-soft/40 ${
              errors.photo || photoError ? "border-danger" : "border-primary/40"
            }`}
            htmlFor="pet-photo"
          >
            {previewUrl || existingPhotoUrl ? (
              <img
                alt={t("petPhotoPreviewAlt").replace("{name}", values.name || t("petNamePlaceholder"))}
                className="h-52 w-full object-cover"
                src={previewUrl ?? existingPhotoUrl ?? undefined}
              />
            ) : (
              <div className="px-5 py-8">
                <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <ImagePlus aria-hidden size={23} />
                </span>
                <span className="block font-semibold text-ink">{t("petPhotoChoose")}</span>
                <span className="mt-1 block text-sm text-muted">{t("petPhotoFormats")}</span>
              </div>
            )}
            <input
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              id="pet-photo"
              onChange={handlePhotoChange}
              type="file"
            />
          </label>
          <p className="mb-0 mt-2 text-sm text-muted">{t("petPhotoPublicHint")}</p>
          {(errors.photo || photoError) && (
            <p className="mb-0 mt-1.5 text-sm text-danger" id="pet-photo-error" role="alert">
              {photoError || errors.photo}
            </p>
          )}
        </div>

        <div className="space-y-6">
          <Field error={errors.name} id="pet-name" label={t("petName")}>
            <TextInput
              autoComplete="off"
              error={errors.name}
              id="pet-name"
              maxLength={50}
              onChange={(event) => updateValue("name", event.target.value)}
              placeholder={t("petNamePlaceholder")}
              value={values.name}
            />
          </Field>

          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-2 text-sm font-semibold text-ink">{t("petSpecies")}</legend>
            <div className="grid grid-cols-2 gap-3">
              {(["dog", "cat"] as const).map((species) => (
                <button
                  aria-pressed={values.species === species}
                  className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-control border text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    values.species === species
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border-strong bg-white text-ink hover:border-primary/50"
                  }`}
                  key={species}
                  onClick={() => updateValue("species", species)}
                  type="button"
                >
                  <PawPrint aria-hidden size={23} />
                  {t(species)}
                </button>
              ))}
            </div>
            {errors.species && <p className="mb-0 mt-1.5 text-sm text-danger" role="alert">{errors.species}</p>}
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="pet-breed" label={t("petBreed")}>
              <TextInput id="pet-breed" onChange={(event) => updateValue("breed", event.target.value)} value={values.breed} />
            </Field>
            <Field error={errors.sex} id="pet-sex" label={t("petSex")}>
              <select
                aria-describedby={errors.sex ? "pet-sex-error" : undefined}
                aria-invalid={Boolean(errors.sex)}
                className={controlClass}
                id="pet-sex"
                onChange={(event) => updateValue("sex", event.target.value)}
                value={values.sex}
              >
                <option value="">{t("petSelectOption")}</option>
                <option value="M">{t("petMale")}</option>
                <option value="F">{t("petFemale")}</option>
              </select>
            </Field>
            <Field error={errors.yearsOld} id="pet-age" label={t("petAge")}>
              <TextInput
                error={errors.yearsOld}
                id="pet-age"
                max={25}
                min={0}
                onChange={(event) => updateValue("yearsOld", event.target.value)}
                placeholder={t("petOptional")}
                type="number"
                value={values.yearsOld}
              />
            </Field>
            <Field hint={t("petSizeApiHint")} id="pet-size" label={t("petSize")}>
              <select
                className={controlClass}
                id="pet-size"
                onChange={(event) => updateValue("size", event.target.value)}
                value={values.size}
              >
                <option value="">{t("petOptional")}</option>
                {(["S", "M", "L", "XL"] as const).map((size) => (
                  <option key={size} value={size}>{t(`petSize${size}` as "petSizeS" | "petSizeM" | "petSizeL" | "petSizeXL")}</option>
                ))}
              </select>
            </Field>
            <Field error={errors.color} id="pet-color" label={t("petColor")}>
              <TextInput
                error={errors.color}
                id="pet-color"
                maxLength={50}
                onChange={(event) => updateValue("color", event.target.value)}
                value={values.color}
              />
            </Field>
            <Field error={errors.reward} hint={t("petRewardHint")} id="pet-reward" label={t("petReward")}>
              <TextInput
                error={errors.reward}
                id="pet-reward"
                max={10000}
                min={0}
                onChange={(event) => updateValue("reward", event.target.value)}
                placeholder={t("petRewardPlaceholder")}
                type="number"
                value={values.reward}
              />
            </Field>
          </div>

          <Field error={errors.description} id="pet-description" label={t("petNotes")}>
            <textarea
              aria-describedby={errors.description ? "pet-description-error" : undefined}
              aria-invalid={Boolean(errors.description)}
              className={`${controlClass} h-28 resize-y py-3`}
              id="pet-description"
              maxLength={500}
              onChange={(event) => updateValue("description", event.target.value)}
              value={values.description}
            />
          </Field>
        </div>

        {formError && (
          <div className="mt-6 rounded-control border border-danger/20 bg-danger/5 p-3 text-sm text-danger" role="alert">
            {formError}
            {savedPetId && (
              <p className="mb-0 mt-2 text-danger">
                {t("petPhotoRetryHint")}
              </p>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button asChild variant="outline">
            <Link to="/meus-pets">{t("cancel")}</Link>
          </Button>
          <Button disabled={mutation.isPending} type="submit">
            <Upload aria-hidden size={17} />
            {mutation.isPending
              ? t("petSaving")
              : t(isEditing ? "petSaveChanges" : "petSaveNew")}
          </Button>
        </div>
      </form>
    </main>
  );
}
