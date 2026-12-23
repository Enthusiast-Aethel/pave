import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Fingerprint, KeyRound, Lock } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        checked ? "bg-brand-700" : "bg-slate-200"
      }`}
    >
      <span
        className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export default function Security() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [biometrics, setBiometrics] = useState(
    () => localStorage.getItem("pave_biometrics") === "true"
  );
  const [requireOtp, setRequireOtp] = useState(
    () => localStorage.getItem("pave_require_otp") === "true"
  );

  const toggleBiometrics = (val) => {
    setBiometrics(val);
    localStorage.setItem("pave_biometrics", String(val));
  };

  const toggleOtp = (val) => {
    setRequireOtp(val);
    localStorage.setItem("pave_require_otp", String(val));
  };

  return (
    <div className="min-h-dvh bg-surface pb-28">
      <header className="relative overflow-hidden bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 px-5 pb-6 pt-[calc(1.25rem+env(safe-area-inset-top))] text-white">
        <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-4 -top-6 h-32 w-32 rounded-full border border-white/10" />

        <div className="relative flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label={t("back")}
            className="-ml-1.5 flex h-8 w-8 items-center justify-center rounded-full text-white/90 transition hover:bg-white/10"
          >
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-base font-bold tracking-tight">{t("security")}</h1>
        </div>
        <p className="relative mt-2.5 text-xs text-white/75">
          {t("security_subtitle")}
        </p>
      </header>

      <main className="mx-auto w-full max-w-[430px] px-4 pt-5">
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
          <ul className="divide-y divide-slate-100">
            <li className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-brand-700">
                  <Fingerprint size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">
                    {t("fingerprint_unlock")}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t("fingerprint_sub")}
                  </p>
                </div>
              </div>
              <Toggle
                checked={biometrics}
                onChange={toggleBiometrics}
                label={t("fingerprint_unlock")}
              />
            </li>

            <li className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-700">
                  <KeyRound size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">
                    {t("require_otp")}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t("require_otp_sub")}
                  </p>
                </div>
              </div>
              <Toggle
                checked={requireOtp}
                onChange={toggleOtp}
                label={t("require_otp")}
              />
            </li>

            <li>
              <Link
                to="/profile/security/password"
                className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-slate-50"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                    <Lock size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink">
                      {t("change_password_title")}
                    </p>
                    <p className="text-xs text-slate-500">
                      {t("change_password_sub")}
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="shrink-0 text-slate-400" />
              </Link>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}