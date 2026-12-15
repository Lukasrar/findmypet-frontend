import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Check, PawPrint, Upload, UserRound } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useI18n } from "../../i18n";
import { ApiError, setAccessToken } from "../../lib/api";
import { login, register } from "../../lib/auth";
import { Logo } from "../brand/Logo";
import { LanguageSelector } from "../shared/LanguageSelector";
import { Button } from "../ui/button";

type AuthMode = "register" | "login";
type RegisterField = "name" | "username" | "email" | "phone" | "city" | "postalCode" | "password" | "photo";
type FieldErrors = Partial<Record<RegisterField, string>>;

const inputClassName =
  "h-11 w-full rounded-control border border-border-strong bg-white px-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15";

function getErrorMessage(error: unknown) {
  if (!(error instanceof ApiError)) return null;

  try {
    const body: unknown = JSON.parse(error.message);
    if (typeof body === "string") return body;
    if (body && typeof body === "object" && "message" in body) {
      const message = body.message;
      if (typeof message === "string") return message;
      if (Array.isArray(message)) return message.filter((item) => typeof item === "string").join(". ");
    }
  } catch {
    return error.message;
  }
  return error.message;
}

function getFieldErrors(error: unknown): FieldErrors {
  if (!(error instanceof ApiError) || error.status !== 409) return {};
  const message = getErrorMessage(error)?.toLowerCase() ?? "";
  const errors: FieldErrors = {};

  if (message.includes("username") || message.includes("usuário") || message.includes("utilizador")) {
    errors.username = message;
  }
  if (message.includes("email") || message.includes("e-mail")) {
    errors.email = message;
  }
  return errors;
}

export function AuthPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mode, setMode] = useState<AuthMode>(searchParams.get("modo") === "cadastro" ? "register" : "login");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const nextMode = searchParams.get("modo") === "cadastro" ? "register" : "login";
    setMode(nextMode);
    setFormError("");
    setFieldErrors({});
  }, [searchParams]);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview("");
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function changeMode(nextMode: AuthMode) {
    setSearchParams(nextMode === "register" ? { modo: "cadastro" } : {});
    setFormError("");
    setFieldErrors({});
  }

  function handlePhotoChange(file?: File) {
    setFieldErrors((previous) => ({ ...previous, photo: undefined }));
    if (!file) {
      setPhoto(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFieldErrors((previous) => ({ ...previous, photo: t("authInvalidPhoto") }));
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors((previous) => ({ ...previous, photo: t("authPhotoTooLarge") }));
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setPhoto(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setFieldErrors({});
    const formData = new FormData(event.currentTarget);

    if (mode === "register") {
      const phone = String(formData.get("phone") ?? "").trim();
      const password = String(formData.get("password") ?? "");
      const confirmPassword = String(formData.get("confirmPassword") ?? "");
      const validationErrors: FieldErrors = {};
      if (!phone) validationErrors.phone = t("authRequiredPhone");
      if (password.length < 8) validationErrors.password = t("authRequiredPassword");
      if (password !== confirmPassword) validationErrors.password = t("authPasswordMismatch");
      if (Object.keys(validationErrors).length > 0) {
        setFieldErrors(validationErrors);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const response =
        mode === "register"
          ? await register({
              name: String(formData.get("name") ?? "").trim(),
              username: String(formData.get("username") ?? "").trim(),
              email: String(formData.get("email") ?? "").trim(),
              phone: String(formData.get("phone") ?? "").trim(),
              city: String(formData.get("city") ?? "").trim(),
              postalCode: String(formData.get("postalCode") ?? "").trim(),
              password: String(formData.get("password") ?? ""),
              photo: photo ?? undefined,
            })
          : await login({
              identifier: String(formData.get("identifier") ?? "").trim(),
              password: String(formData.get("password") ?? ""),
            });
      setAccessToken(response.accessToken);
      navigate("/meus-pets", { replace: true });
    } catch (error) {
      setFieldErrors(getFieldErrors(error));
      setFormError(
        getErrorMessage(error) ??
          (mode === "register" ? t("authRegisterError") : t("authLoginError")),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const errorMessage = (field: RegisterField) => fieldErrors[field];

  return (
    <main className="min-h-screen bg-canvas">
      <div className="mx-auto grid min-h-screen max-w-[1440px] md:grid-cols-[0.88fr_1.12fr]">
        <aside className="relative overflow-hidden bg-graphite px-6 pb-7 pt-5 text-white md:flex md:min-h-screen md:flex-col md:justify-between md:px-12 md:py-10 lg:px-16">
          <div className="absolute -right-32 top-28 hidden h-80 w-80 rounded-full border border-white/5 md:block" />
          <div className="absolute -right-20 top-40 hidden h-56 w-56 rounded-full border border-white/5 md:block" />
          <div className="relative flex items-center justify-between">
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

            <form className="space-y-4" onSubmit={handleSubmit}>
              {mode === "register" ? (
                <>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor="name">{t("authName")}</label>
                    <input autoComplete="name" className={inputClassName} id="name" name="name" required />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor="username">{t("authUsername")}</label>
                    <input autoComplete="username" className={inputClassName} id="username" name="username" required />
                    {errorMessage("username") && <p className="mb-0 mt-1 text-xs text-danger">{errorMessage("username")}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor="email">{t("authEmail")}</label>
                    <input autoComplete="email" className={inputClassName} id="email" name="email" required type="email" />
                    {errorMessage("email") && <p className="mb-0 mt-1 text-xs text-danger">{errorMessage("email")}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor="phone">{t("authPhone")} <span className="text-danger">*</span></label>
                    <input
                      aria-describedby={errorMessage("phone") ? "phone-error" : undefined}
                      aria-invalid={Boolean(errorMessage("phone"))}
                      aria-required="true"
                      autoComplete="tel"
                      className={inputClassName}
                      id="phone"
                      name="phone"
                      type="tel"
                    />
                    <p className="mb-0 mt-1 text-xs leading-5 text-muted">{t("authPhoneHint")}</p>
                    {errorMessage("phone") && <p className="mb-0 mt-1 text-xs text-danger" id="phone-error">{errorMessage("phone")}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor="city">{t("authCity")}</label>
                      <input autoComplete="address-level2" className={inputClassName} id="city" name="city" required />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor="postalCode">{t("authPostalCode")}</label>
                      <input autoComplete="postal-code" className={inputClassName} id="postalCode" name="postalCode" required />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor="password">{t("authPassword")}</label>
                      <input autoComplete={mode === "register" ? "new-password" : "current-password"} className={inputClassName} id="password" minLength={8} name="password" required type="password" />
                      {errorMessage("password") && <p className="mb-0 mt-1 text-xs text-danger">{errorMessage("password")}</p>}
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor="confirmPassword">{t("authConfirmPassword")}</label>
                      <input autoComplete="new-password" className={inputClassName} id="confirmPassword" minLength={8} name="confirmPassword" required type="password" />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-ink">{t("authPhoto")}</span>
                      <button
                        className="text-xs font-semibold text-primary hover:text-primary-hover"
                        onClick={() => handlePhotoChange()}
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
                        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-control border border-border-strong bg-white px-3 text-xs font-semibold text-ink hover:bg-canvas">
                          <Upload aria-hidden size={14} />
                          {t("authUpload")}
                          <input
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(event) => handlePhotoChange(event.target.files?.[0])}
                            ref={fileInputRef}
                            type="file"
                          />
                        </label>
                        <p className="mb-0 mt-1 text-[11px] text-muted">{t("authPhotoHint")}</p>
                      </div>
                    </div>
                    {errorMessage("photo") && <p className="mb-0 mt-1 text-xs text-danger">{errorMessage("photo")}</p>}
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor="identifier">{t("authIdentifier")}</label>
                    <input autoComplete="username" className={inputClassName} id="identifier" name="identifier" required />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor="password">{t("authPassword")}</label>
                    <input autoComplete="current-password" className={inputClassName} id="password" name="password" required type="password" />
                  </div>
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
                {isSubmitting ? t("authLoading") : mode === "register" ? t("authSubmitRegister") : t("authSubmitLogin")}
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
