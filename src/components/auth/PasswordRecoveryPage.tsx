import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { LockKeyhole } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useI18n } from "../../i18n";
import { recoverPassword } from "../../lib/password-recovery";
import { Logo } from "../brand/Logo";
import { LanguageSelector } from "../shared/LanguageSelector";
import { Button } from "../ui/button";

interface RecoveryValues {
  username: string;
  email: string;
  postalCode: string;
  password: string;
  confirmPassword: string;
}

const inputClassName =
  "h-11 w-full rounded-control border border-border-strong bg-white px-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15";

export function PasswordRecoveryPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [formError, setFormError] = useState("");
  const [isBlocked, setIsBlocked] = useState(false);

  const formik = useFormik<RecoveryValues>({
    initialValues: {
      username: "",
      email: "",
      postalCode: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      username: Yup.string()
        .trim()
        .min(3, t("authUsernameLength"))
        .max(50, t("authUsernameLength"))
        .matches(/^[a-zA-Z0-9_.-]+$/, t("authUsernameFormat"))
        .required(t("authRequiredField")),
      email: Yup.string()
        .trim()
        .email(t("authInvalidEmail"))
        .max(50, t("authEmailTooLong"))
        .required(t("authRequiredField")),
      postalCode: Yup.string()
        .trim()
        .matches(/^\d{5}-?\d{3}$/, {
          message: t("authZipCodeFormat"),
          excludeEmptyString: true,
        })
        .required(t("authRequiredField")),
      password: Yup.string()
        .min(8, t("authRequiredPassword"))
        .max(72, t("authPasswordTooLong"))
        .required(t("authRequiredField")),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("password")], t("authPasswordMismatch"))
        .required(t("authRequiredField")),
    }),
    onSubmit: async (values) => {
      setFormError("");
      try {
        const result = await recoverPassword({
          username: values.username.trim(),
          email: values.email.trim(),
          zipCode: values.postalCode.trim(),
          password: values.password,
        });

        if (result === "invalid") {
          setFormError(t("recoveryDetailsMismatch"));
          return;
        }
        if (result === "rate-limited") {
          setIsBlocked(true);
          setFormError(t("recoveryRateLimit"));
          return;
        }

        navigate("/entrar", { replace: true, state: { passwordChanged: true } });
      } catch {
        setFormError(t("recoveryRequestError"));
      }
    },
  });

  return (
    <main className="min-h-screen bg-canvas">
      <div className="mx-auto grid min-h-screen max-w-[1440px] md:grid-cols-[0.88fr_1.12fr]">
        <aside className="relative overflow-hidden bg-graphite px-6 pb-7 pt-5 text-white md:flex md:min-h-screen md:flex-col md:justify-between md:px-12 md:py-10 lg:px-16">
          <div className="absolute -right-32 top-28 hidden h-80 w-80 rounded-full border border-white/5 md:block" />
          <div className="absolute -right-20 top-40 hidden h-56 w-56 rounded-full border border-white/5 md:block" />
          <div className="relative">
            <Logo className="text-[22px]" inverse />
          </div>
          <div className="relative mt-7 md:mt-0">
            <div className="mb-4 hidden text-sm font-semibold uppercase tracking-[0.14em] text-blue-300 md:block">
              fyndmypet
            </div>
            <div className="flex items-center gap-3 md:block">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/20 text-blue-200 md:mb-5 md:h-14 md:w-14">
                <LockKeyhole aria-hidden size={22} />
              </div>
              <h1 className="m-0 max-w-md text-2xl font-extrabold leading-tight tracking-tight md:text-4xl lg:text-5xl">
                {t("recoverySideTitle")}
              </h1>
            </div>
            <p className="mb-0 mt-2 max-w-md text-sm leading-6 text-white/70 md:mt-5 md:text-lg md:leading-7">
              {t("recoverySideDescription")}
            </p>
          </div>
          <p className="relative mb-0 mt-4 hidden text-xs text-white/45 md:block">
            © fyndmypet
          </p>
        </aside>

        <section className="mx-auto w-full max-w-2xl px-5 pb-10 pt-7 sm:px-8 md:flex md:items-center md:px-10 md:py-12 lg:px-16">
          <div className="w-full">
            <div className="mb-8 flex justify-end">
              <LanguageSelector />
            </div>

            <div className="mb-7">
              <h2 className="m-0 text-2xl font-bold tracking-tight text-ink">
                {t("recoveryTitle")}
              </h2>
              <p className="mb-0 mt-2 text-sm leading-6 text-muted">
                {t("recoverySubtitle")}
              </p>
            </div>

            <form className="space-y-4" noValidate onSubmit={formik.handleSubmit}>
              <RecoveryField
                autoComplete="username"
                formik={formik}
                label={t("authUsername")}
                name="username"
                type="text"
              />
              <RecoveryField
                autoComplete="email"
                formik={formik}
                label={t("authEmail")}
                name="email"
                type="email"
              />
              <RecoveryField
                autoComplete="postal-code"
                formik={formik}
                label={t("authPostalCode")}
                name="postalCode"
                type="text"
              />
              <RecoveryField
                autoComplete="new-password"
                formik={formik}
                label={t("authPassword")}
                name="password"
                type="password"
              />
              <RecoveryField
                autoComplete="new-password"
                formik={formik}
                label={t("authConfirmPassword")}
                name="confirmPassword"
                type="password"
              />

              {formError && (
                <p
                  className="mb-0 rounded-control border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-danger"
                  role="alert"
                >
                  {formError}
                </p>
              )}
              <Button
                className="w-full"
                disabled={formik.isSubmitting || isBlocked}
                type="submit"
              >
                {formik.isSubmitting ? t("authLoading") : t("recoverySavePassword")}
              </Button>
            </form>

            <p className="mb-0 mt-6 text-center text-sm text-muted">
              <Link className="font-semibold text-primary hover:text-primary-hover" to="/entrar">
                {t("recoveryBackToLogin")}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function RecoveryField({
  autoComplete,
  formik,
  label,
  name,
  type,
}: {
  autoComplete: string;
  formik: ReturnType<typeof useFormik<RecoveryValues>>;
  label: string;
  name: keyof RecoveryValues;
  type: "email" | "password" | "text";
}) {
  const field = formik.getFieldProps(name);
  const error = formik.touched[name] ? formik.errors[name] : undefined;
  const errorId = error ? `${name}-error` : undefined;

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink" htmlFor={name}>
        {label} <span aria-hidden="true" className="text-danger">*</span>
      </label>
      <input
        {...field}
        aria-describedby={errorId}
        aria-invalid={Boolean(error)}
        aria-required="true"
        autoComplete={autoComplete}
        className={inputClassName}
        id={name}
        type={type}
      />
      {error && (
        <p className="mb-0 mt-1 text-xs text-danger" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
