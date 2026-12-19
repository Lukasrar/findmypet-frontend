import axios from "axios";
import { useEffect, useState } from "react";
import type { FormEvent, InputHTMLAttributes, ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LockKeyhole, Save, ShieldCheck } from "lucide-react";
import { useI18n } from "../../i18n";
import {
  changePassword,
  getTutorProfile,
  updateTutorProfile,
  type ChangePasswordRequest,
  type TutorProfile,
  type UpdateTutorProfileRequest,
} from "../../lib/profile";
import { ErrorState, LoadingState } from "../shared/FeedbackStates";
import { Button } from "../ui/button";

interface ProfileFormValues {
  name: string;
  email: string;
  phoneNumber: string;
  city: string;
  zipCode: string;
}

const EMPTY_PROFILE: ProfileFormValues = {
  name: "",
  email: "",
  phoneNumber: "",
  city: "",
  zipCode: "",
};

const inputClassName =
  "h-11 w-full rounded-control border border-border-strong bg-white px-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted";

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

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label className="mb-1.5 block text-sm font-semibold text-ink" htmlFor={id}>
        {label}
      </label>
      {children}
      <p className="mb-0 mt-1.5 text-xs leading-5 text-muted">{hint}</p>
    </div>
  );
}

function TextInput({
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  return <input className={inputClassName} id={id} {...props} />;
}

export function ProfilePage() {
  const { language, setLanguage, t } = useI18n();
  const queryClient = useQueryClient();
  const profileQuery = useQuery({
    queryKey: ["tutor-profile"],
    queryFn: getTutorProfile,
  });
  const [values, setValues] = useState<ProfileFormValues>(EMPTY_PROFILE);
  const [passwords, setPasswords] = useState<ChangePasswordRequest>({
    currentPassword: "",
    newPassword: "",
  });
  const [profileStatus, setProfileStatus] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("");
  const [languageStatus, setLanguageStatus] = useState("");

  useEffect(() => {
    if (!profileQuery.data) return;
    setValues({
      name: profileQuery.data.name,
      email: profileQuery.data.email,
      phoneNumber: profileQuery.data.phoneNumber,
      city: profileQuery.data.city,
      zipCode: profileQuery.data.zipCode,
    });
  }, [profileQuery.data]);

  useEffect(() => {
    setProfileStatus("");
    setPasswordStatus("");
  }, [language]);

  useEffect(() => {
    if (profileQuery.data) setLanguage(profileQuery.data.language);
  }, [profileQuery.data?.language, setLanguage]);

  const profileMutation = useMutation({
    mutationFn: (request: UpdateTutorProfileRequest) => updateTutorProfile(request),
    onSuccess: async (profile) => {
      queryClient.setQueryData<TutorProfile>(["tutor-profile"], profile);
      setProfileStatus(t("profileSaved"));
      await queryClient.invalidateQueries({ queryKey: ["tutor-profile"] });
    },
    onError: (error) => setProfileStatus(getApiError(error, t("profileSaveError"))),
  });

  const passwordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      setPasswords({ currentPassword: "", newPassword: "" });
      setPasswordStatus(t("passwordChanged"));
    },
    onError: (error) => setPasswordStatus(getApiError(error, t("passwordChangeError"))),
  });

  const languageMutation = useMutation({
    mutationFn: (nextLanguage: "pt" | "en") =>
      updateTutorProfile({ language: nextLanguage }),
    onSuccess: () => setLanguageStatus(t("languageSaved")),
    onError: (error) => setLanguageStatus(getApiError(error, t("languageSaveError"))),
  });

  if (profileQuery.isPending) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-12 md:px-8">
        <LoadingState />
      </main>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-12 md:px-8">
        <ErrorState
          message={getApiError(profileQuery.error, t("profileLoadError"))}
          onRetry={() => void profileQuery.refetch()}
        />
      </main>
    );
  }

  function updateField(field: keyof ProfileFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setProfileStatus("");
  }

  function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileStatus("");
    profileMutation.mutate({
      name: values.name.trim(),
      email: values.email.trim(),
      phoneNumber: values.phoneNumber.trim(),
      city: values.city.trim(),
      zipCode: values.zipCode.trim(),
    });
  }

  function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordStatus("");
    passwordMutation.mutate(passwords);
  }

  return (
    <main className="mx-auto max-w-4xl px-5 pb-12 pt-7 md:px-8 md:pb-16 md:pt-10">
      <header className="mb-7">
        <h1 className="m-0 text-3xl font-bold tracking-tight text-ink">{t("myProfile")}</h1>
        <p className="mb-0 mt-2 text-sm text-muted">{t("profileDescription")}</p>
      </header>

      <section
        aria-labelledby="profile-details-title"
        className="rounded-card border border-border bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="mb-6 border-b border-border pb-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
              <ShieldCheck aria-hidden size={19} />
            </span>
            <div className="min-w-0">
              <h2 className="m-0 text-lg font-bold text-ink" id="profile-details-title">
                {profileQuery.data.name}
              </h2>
              <p className="mb-0 mt-1 text-sm text-muted">@{profileQuery.data.username}</p>
            </div>
          </div>
        </div>

        <form className="space-y-5" onSubmit={submitProfile}>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field hint={t("profileNamePublic")} id="profile-name" label={t("authName")}>
              <TextInput
                autoComplete="name"
                id="profile-name"
                maxLength={100}
                onChange={(event) => updateField("name", event.target.value)}
                required
                value={values.name}
              />
            </Field>
            <Field hint={t("profileUsernameLocked")} id="profile-username" label={t("authUsername")}>
              <TextInput
                disabled
                id="profile-username"
                value={`@${profileQuery.data.username}`}
              />
            </Field>
            <Field hint={t("profileEmailPrivate")} id="profile-email" label={t("authEmail")}>
              <TextInput
                autoComplete="email"
                id="profile-email"
                maxLength={50}
                onChange={(event) => updateField("email", event.target.value)}
                required
                type="email"
                value={values.email}
              />
            </Field>
            <Field hint={t("profilePhonePublic")} id="profile-phone" label={t("authPhone")}>
              <TextInput
                autoComplete="tel"
                id="profile-phone"
                onChange={(event) => updateField("phoneNumber", event.target.value)}
                required
                type="tel"
                value={values.phoneNumber}
              />
            </Field>
            <Field hint={t("profileCityPublic")} id="profile-city" label={t("authCity")}>
              <TextInput
                autoComplete="address-level2"
                id="profile-city"
                maxLength={50}
                onChange={(event) => updateField("city", event.target.value)}
                required
                value={values.city}
              />
            </Field>
            <Field hint={t("profileZipPrivate")} id="profile-zip" label={t("authPostalCode")}>
              <TextInput
                autoComplete="postal-code"
                id="profile-zip"
                onChange={(event) => updateField("zipCode", event.target.value)}
                required
                value={values.zipCode}
              />
            </Field>
          </div>

          {profileStatus && (
            <p
              className={`mb-0 rounded-control border px-3 py-2.5 text-sm ${
                profileMutation.isError
                  ? "border-red-200 bg-red-50 text-danger"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
              role={profileMutation.isError ? "alert" : "status"}
            >
              {profileStatus}
            </p>
          )}
          <Button
            className="w-full sm:w-auto"
            disabled={profileMutation.isPending}
            type="submit"
          >
            <Save aria-hidden size={17} />
            {profileMutation.isPending ? t("savingChanges") : t("saveChanges")}
          </Button>
        </form>
      </section>

      <section
        aria-labelledby="security-language-title"
        className="mt-6 rounded-card border border-border bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="mb-6 flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
            <LockKeyhole aria-hidden size={19} />
          </span>
          <div>
            <h2 className="m-0 text-lg font-bold text-ink" id="security-language-title">
              {t("securityAndLanguage")}
            </h2>
            <p className="mb-0 mt-1 text-sm text-muted">{t("securityDescription")}</p>
          </div>
        </div>

        <form className="space-y-4" onSubmit={submitPassword}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field hint={t("currentPasswordHint")} id="current-password" label={t("currentPassword")}>
              <TextInput
                autoComplete="current-password"
                id="current-password"
                maxLength={72}
                onChange={(event) => {
                  setPasswords((current) => ({ ...current, currentPassword: event.target.value }));
                  setPasswordStatus("");
                }}
                required
                type="password"
                value={passwords.currentPassword}
              />
            </Field>
            <Field hint={t("newPasswordHint")} id="new-password" label={t("newPassword")}>
              <TextInput
                autoComplete="new-password"
                id="new-password"
                maxLength={72}
                minLength={8}
                onChange={(event) => {
                  setPasswords((current) => ({ ...current, newPassword: event.target.value }));
                  setPasswordStatus("");
                }}
                required
                type="password"
                value={passwords.newPassword}
              />
            </Field>
          </div>
          {passwordStatus && (
            <p
              className={`mb-0 rounded-control border px-3 py-2.5 text-sm ${
                passwordMutation.isError
                  ? "border-red-200 bg-red-50 text-danger"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
              role={passwordMutation.isError ? "alert" : "status"}
            >
              {passwordStatus}
            </p>
          )}
          <Button disabled={passwordMutation.isPending} type="submit" variant="outline">
            {passwordMutation.isPending ? t("changingPassword") : t("changePassword")}
          </Button>
        </form>

        <div className="mt-6 border-t border-border pt-5">
          <label className="mb-1.5 block text-sm font-semibold text-ink" htmlFor="profile-language">
            {t("interfaceLanguage")}
          </label>
          <p className="mb-2 mt-0 text-xs leading-5 text-muted">{t("interfaceLanguageHint")}</p>
          <select
            className={`${inputClassName} max-w-xs`}
            disabled={languageMutation.isPending}
            id="profile-language"
            onChange={(event) => {
              const nextLanguage = event.target.value === "pt" ? "pt" : "en";
              setLanguage(nextLanguage);
              setLanguageStatus("");
              languageMutation.mutate(nextLanguage);
            }}
            value={language}
          >
            <option value="pt">Português</option>
            <option value="en">English</option>
          </select>
          {languageStatus && (
            <p
              className={`mb-0 mt-2 text-sm ${
                languageMutation.isError ? "text-danger" : "text-emerald-700"
              }`}
              role={languageMutation.isError ? "alert" : "status"}
            >
              {languageStatus}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
