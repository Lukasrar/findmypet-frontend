import { useEffect, useMemo, useRef, useState } from "react";
import type { HTMLInputTypeAttribute } from "react";
import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import { useFormik } from "formik";
import type { FormikProps } from "formik";
import * as Yup from "yup";
import { Check, PawPrint, Upload, UserRound } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useI18n, type TranslationKey } from "../../i18n";
import { setAccessToken, setRefreshToken } from "../../lib/api";
import { login, register, type LoginRequest, type RegisterRequest } from "../../lib/auth";
import type { AuthResponse } from "../../types/api";
import { Logo } from "../brand/Logo";
import { LanguageSelector } from "../shared/LanguageSelector";
import { Button } from "../ui/button";

type AuthMode = "register" | "login";

interface AuthValues {
  name: string;
  username: string;
  email: string;
  phone: string;
  city: string;
  postalCode: string;
  password: string;
  confirmPassword: string;
  loginEmail: string;
  photo: File | null;
}

type TextFieldName = Exclude<keyof AuthValues, "photo">;
type DuplicateField = "username" | "email";
type FieldErrors = Partial<Record<DuplicateField, string>>;
type Translate = (key: TranslationKey) => string;
type AuthSubmission =
  | { mode: "register"; payload: RegisterRequest }
  | { mode: "login"; payload: LoginRequest };

const inputClassName =
  "h-11 w-full rounded-control border border-border-strong bg-white px-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15";

function getResponseMessage(data: unknown): string | null {
  if (typeof data === "string") {
    try {
      return getResponseMessage(JSON.parse(data) as unknown) ?? data;
    } catch {
      return data;
    }
  }
  if (data && typeof data === "object" && "message" in data) {
    const message = data.message;
    if (typeof message === "string") return message;
    if (Array.isArray(message)) {
      return message.filter((item): item is string => typeof item === "string").join(". ");
    }
  }
  return null;
}

function getApiErrorMessage(error: unknown) {
  return axios.isAxiosError(error) ? getResponseMessage(error.response?.data) : null;
}

function getDuplicateFieldErrors(error: unknown): FieldErrors {
  if (!axios.isAxiosError(error) || error.response?.status !== 409) return {};
  const message = getApiErrorMessage(error)?.toLowerCase() ?? "";
  const errors: FieldErrors = {};

  if (message.includes("username") || message.includes("usuário") || message.includes("utilizador")) {
    errors.username = message;
  }
  if (message.includes("email") || message.includes("e-mail")) errors.email = message;
  return errors;
}

function getRegisterSchema(t: Translate) {
  const required = t("authRequiredField");

  return Yup.object({
    name: Yup.string()
      .trim()
      .min(2, t("authNameLength"))
      .max(100, t("authNameLength"))
      .required(required),
    username: Yup.string()
      .trim()
      .min(3, t("authUsernameLength"))
      .max(50, t("authUsernameLength"))
      .matches(/^[a-zA-Z0-9_.-]+$/, t("authUsernameFormat"))
      .required(required),
    email: Yup.string()
      .trim()
      .email(t("authInvalidEmail"))
      .max(50, t("authEmailTooLong"))
      .required(required),
    phone: Yup.string()
      .trim()
      .matches(/^\+[1-9]\d{1,14}$/, {
        message: t("authPhoneFormat"),
        excludeEmptyString: true,
      })
      .required(t("authRequiredPhone")),
    city: Yup.string().trim().max(50, t("authCityTooLong")).required(required),
    postalCode: Yup.string()
      .trim()
      .matches(/^\d{5}-?\d{3}$/, {
        message: t("authZipCodeFormat"),
        excludeEmptyString: true,
      })
      .required(required),
    password: Yup.string()
      .min(8, t("authRequiredPassword"))
      .max(72, t("authPasswordTooLong"))
      .required(required),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], t("authPasswordMismatch"))
      .required(required),
    photo: Yup.mixed<File>()
      .nullable()
      .test(
        "photo-format",
        t("authInvalidPhoto"),
        (file) => !file || ["image/jpeg", "image/png", "image/webp"].includes(file.type),
      )
      .test("photo-size", t("authPhotoTooLarge"), (file) => !file || file.size <= 5 * 1024 * 1024),
  });
}

function getLoginSchema(t: Translate) {
  const required = t("authRequiredField");

  return Yup.object({
    loginEmail: Yup.string()
      .trim()
      .email(t("authInvalidEmail"))
      .max(50, t("authEmailTooLong"))
      .required(required),
    password: Yup.string().required(required),
  });
}

function TextField({
  autoComplete,
  formik,
  hint,
  label,
  name,
  required = false,
  type = "text",
}: {
  autoComplete?: string;
  formik: FormikProps<AuthValues>;
  hint?: string;
  label: string;
  name: TextFieldName;
  required?: boolean;
  type?: HTMLInputTypeAttribute;
}) {
  const field = formik.getFieldProps(name);
  const error = formik.touched[name] ? formik.errors[name] : undefined;
  const hintId = hint ? `${name}-hint` : undefined;
  const errorId = error ? `${name}-error` : undefined;

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor={name}>
        {label} {required && <span aria-hidden="true" className="text-danger">*</span>}
      </label>
      <input
        {...field}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        aria-invalid={Boolean(error)}
        aria-required={required}
        autoComplete={autoComplete}
        className={inputClassName}
        id={name}
        type={type}
      />
      {hint && <p className="mb-0 mt-1 text-xs leading-5 text-muted" id={hintId}>{hint}</p>}
      {error && <p className="mb-0 mt-1 text-xs text-danger" id={errorId}>{error}</p>}
    </div>
  );
}

export function AuthPage() {
  const { language, t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const mode: AuthMode = searchParams.get("modo") === "cadastro" ? "register" : "login";
  const passwordChanged =
    location.state !== null &&
    typeof location.state === "object" &&
    "passwordChanged" in location.state &&
    location.state.passwordChanged === true;
  const [formError, setFormError] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const validationSchema = useMemo(
    () => (mode === "register" ? getRegisterSchema(t) : getLoginSchema(t)),
    [mode, t],
  );
  const authMutation = useMutation<AuthResponse, unknown, AuthSubmission>({
    mutationFn: ({ mode: requestMode, payload }) =>
      requestMode === "register" ? register(payload) : login(payload),
  });

  const formik = useFormik<AuthValues>({
    initialValues: {
      name: "",
      username: "",
      email: "",
      phone: "",
      city: "",
      postalCode: "",
      password: "",
      confirmPassword: "",
      loginEmail: "",
      photo: null,
    },
    validationSchema,
    onSubmit: async (values, helpers) => {
      setFormError("");
      try {
        const request: AuthSubmission =
          mode === "register"
            ? {
                mode: "register",
                payload: {
                  name: values.name.trim(),
                  username: values.username.trim(),
                  email: values.email.trim(),
                  phoneNumber: values.phone.trim(),
                  city: values.city.trim(),
                  zipCode: values.postalCode.trim(),
                  password: values.password,
                  language,
                },
              }
            : {
                mode: "login",
                payload: {
                  email: values.loginEmail.trim(),
                  password: values.password,
                },
              };
        const response = await authMutation.mutateAsync(request);

        setAccessToken(response.accessToken);
        setRefreshToken(response.refreshToken);
        navigate("/meus-pets", { replace: true });
      } catch (error) {
        Object.entries(getDuplicateFieldErrors(error)).forEach(([field, message]) => {
          if (message) helpers.setFieldError(field, message);
        });
        setFormError(
          getApiErrorMessage(error) ??
            (mode === "register" ? t("authRegisterError") : t("authLoginError")),
        );
      }
    },
  });

  useEffect(() => {
    const photo = formik.values.photo;
    if (!photo) {
      setPhotoPreview("");
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [formik.values.photo]);

  function changeMode(nextMode: AuthMode) {
    setSearchParams(nextMode === "register" ? { modo: "cadastro" } : {});
    setFormError("");
    formik.setErrors({});
    formik.setTouched({});
  }

  function setPhoto(file: File | null) {
    void formik.setFieldTouched("photo", true, false);
    void formik.setFieldValue("photo", file);
  }

  const photoError = formik.touched.photo ? formik.errors.photo : undefined;
  const isSubmitting = formik.isSubmitting || authMutation.isPending;

  return (
    <main className="min-h-screen bg-canvas">
      <div className="mx-auto grid min-h-screen max-w-[1440px] md:grid-cols-[0.88fr_1.12fr]">
        <aside className="relative overflow-hidden bg-graphite px-6 pb-7 pt-5 text-white md:flex md:min-h-screen md:flex-col md:justify-between md:px-12 md:py-10 lg:px-16">
          <div className="absolute -right-32 top-28 hidden h-80 w-80 rounded-full border border-white/5 md:block" />
          <div className="absolute -right-20 top-40 hidden h-56 w-56 rounded-full border border-white/5 md:block" />
          <div className="relative">
            <Logo className="text-[22px]" inverse />
          </div>
          <div className="relative hidden max-w-lg md:block">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.14em] text-blue-300">
              fyndmypet
            </p>
            <h1 className="m-0 max-w-md text-4xl font-extrabold leading-tight tracking-tight lg:text-5xl">
              {t("authTagline")}
            </h1>
            <p className="mb-0 mt-5 max-w-md text-lg font-semibold text-white">
              {t("authFreeTitle")}
            </p>
            <p className="mb-9 mt-2 max-w-md text-base leading-7 text-white/70">
              {t("authFreeDescription")}
            </p>
            <div className="flex max-w-sm items-center gap-4 rounded-card border border-white/10 bg-white/[0.06] p-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/20 text-blue-200">
                <PawPrint aria-hidden size={27} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="m-0 font-semibold">{t("authSampleName")}</p>
                <p className="mb-0 mt-1 text-xs text-white/60">{t("authSampleDescription")}</p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                <Check aria-hidden size={17} />
              </div>
            </div>
          </div>
          <p className="relative mb-0 mt-4 hidden text-xs text-white/45 md:block">
            © fyndmypet
          </p>
        </aside>

        <section className="mx-auto w-full max-w-2xl px-5 pb-10 pt-7 sm:px-8 md:flex md:items-center md:px-10 md:py-12 lg:px-16">
          <div className="w-full">
            <div className="mb-4 flex justify-end">
              <LanguageSelector />
            </div>
            {passwordChanged && (
              <p
                className="mb-5 rounded-control border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800"
                role="status"
              >
                {t("recoveryPasswordChanged")}
              </p>
            )}
            <div className="mb-7 grid grid-cols-2 rounded-control bg-[#ECEEF2] p-1" role="tablist">
              <button
                aria-selected={mode === "register"}
                className={`h-10 rounded-[8px] px-3 text-sm font-semibold transition ${
                  mode === "register" ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
                onClick={() => changeMode("register")}
                role="tab"
                type="button"
              >
                {t("authCreateTab")}
              </button>
              <button
                aria-selected={mode === "login"}
                className={`h-10 rounded-[8px] px-3 text-sm font-semibold transition ${
                  mode === "login" ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
                onClick={() => changeMode("login")}
                role="tab"
                type="button"
              >
                {t("authLoginTab")}
              </button>
            </div>

            <div className="mb-6">
              <h2 className="m-0 text-2xl font-bold tracking-tight text-ink">
                {mode === "register" ? t("authRegisterTitle") : t("authLoginTitle")}
              </h2>
              <p className="mb-0 mt-2 text-sm leading-6 text-muted">
                {mode === "register" ? t("authRegisterSubtitle") : t("authLoginSubtitle")}
              </p>
            </div>

            <form className="space-y-4" noValidate onSubmit={formik.handleSubmit}>
              {mode === "register" ? (
                <>
                  <TextField autoComplete="name" formik={formik} label={t("authName")} name="name" required />
                  <TextField autoComplete="username" formik={formik} label={t("authUsername")} name="username" required />
                  <TextField autoComplete="email" formik={formik} label={t("authEmail")} name="email" required type="email" />
                  <TextField
                    autoComplete="tel"
                    formik={formik}
                    hint={t("authPhoneHint")}
                    label={t("authPhone")}
                    name="phone"
                    required
                    type="tel"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <TextField autoComplete="address-level2" formik={formik} label={t("authCity")} name="city" required />
                    <TextField autoComplete="postal-code" formik={formik} label={t("authPostalCode")} name="postalCode" required />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <TextField autoComplete="new-password" formik={formik} label={t("authPassword")} name="password" required type="password" />
                    <TextField autoComplete="new-password" formik={formik} label={t("authConfirmPassword")} name="confirmPassword" required type="password" />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-ink">{t("authPhoto")}</span>
                      <button
                        className="text-xs font-semibold text-primary hover:text-primary-hover"
                        onClick={() => {
                          setPhoto(null);
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        type="button"
                      >
                        {t("authSkip")}
                      </button>
                    </div>
                    <div className="flex items-center gap-3 rounded-control border border-dashed border-border-strong bg-white p-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-canvas text-muted">
                        {photoPreview ? (
                          <img alt="" className="h-full w-full object-cover" src={photoPreview} />
                        ) : (
                          <UserRound aria-hidden size={21} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <label
                          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-control border border-border-strong bg-white px-3 text-xs font-semibold text-ink hover:bg-canvas"
                          htmlFor="photo"
                        >
                          <Upload aria-hidden size={14} />
                          {t("authUpload")}
                        </label>
                        <input
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          id="photo"
                          onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
                          ref={fileInputRef}
                          type="file"
                        />
                        <p className="mb-0 mt-1 text-[11px] text-muted">{t("authPhotoHint")}</p>
                        <p className="mb-0 mt-1 text-[11px] text-muted">{t("authPhotoNotSupported")}</p>
                      </div>
                    </div>
                    {photoError && <p className="mb-0 mt-1 text-xs text-danger">{photoError}</p>}
                  </div>
                </>
              ) : (
                <>
                  <TextField autoComplete="email" formik={formik} label={t("authIdentifier")} name="loginEmail" required type="email" />
                  <TextField autoComplete="current-password" formik={formik} label={t("authPassword")} name="password" required type="password" />
                  <div className="flex justify-end">
                    <Link className="text-sm font-semibold text-primary hover:text-primary-hover" to="/recuperar-senha">
                      {t("authForgot")}
                    </Link>
                  </div>
                </>
              )}

              {formError && (
                <p className="mb-0 rounded-control border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-danger" role="alert">
                  {formError}
                </p>
              )}
              <Button className="w-full" disabled={isSubmitting} type="submit">
                {isSubmitting
                  ? t("authLoading")
                  : mode === "register"
                    ? t("authSubmitRegister")
                    : t("authSubmitLogin")}
              </Button>
            </form>

            <p className="mb-0 mt-6 text-center text-sm text-muted">
              {mode === "register" ? t("authHaveAccount") : t("authNoAccount")}{" "}
              <button
                className="font-semibold text-primary hover:text-primary-hover"
                onClick={() => changeMode(mode === "register" ? "login" : "register")}
                type="button"
              >
                {mode === "register" ? t("authChooseLogin") : t("authChooseRegister")}
              </button>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
