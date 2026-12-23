import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Scale,
  Shield,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const MENU_ITEMS = [
  {
    to: "/profile/account",
    titleKey: "my_account",
    subKey: "my_account_sub",
    icon: User,
    iconBg: "bg-sky-50 text-sky-700",
  },
  {
    to: "/profile/security",
    titleKey: "security",
    subKey: "security_sub",
    icon: Shield,
    iconBg: "bg-emerald-50 text-brand-700",
  },
  {
    to: "/profile/preferences",
    titleKey: "preferences",
    subKey: "preferences_sub",
    icon: SlidersHorizontal,
    iconBg: "bg-amber-50 text-amber-700",
  },
  {
    to: "/profile/legal",
    titleKey: "legal",
    subKey: "legal_sub",
    icon: Scale,
    iconBg: "bg-indigo-50 text-indigo-700",
  },
];

export default function Profile() {
  const { logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = async () => {
    setConfirmLogout(false);
    await logout?.();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-dvh bg-surface pb-28">
      {/* Compact Canopy Header */}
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
          <h1 className="text-base font-bold tracking-tight">
            {t("my_profile")}
          </h1>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[430px] space-y-4 px-4 pt-5">
        {/* Menu Card */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
          <ul className="divide-y divide-slate-100">
            {MENU_ITEMS.map(({ to, titleKey, subKey, icon: Icon, iconBg }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-slate-50 active:bg-slate-100/80"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg}`}
                    >
                      <Icon size={18} strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink">{t(titleKey)}</p>
                      <p className="truncate text-xs text-slate-500">
                        {t(subKey)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="shrink-0 text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Log Out Button */}
        <button
          type="button"
          onClick={() => setConfirmLogout(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white py-3.5 text-sm font-semibold text-rose-600 shadow-[0_2px_8px_rgba(16,35,58,0.04)] transition hover:bg-rose-50/60 active:scale-[0.99]"
        >
          <LogOut size={17} />
          {t("log_out")}
        </button>
      </main>

      {/* Log Out Confirmation Bottom Sheet */}
      {confirmLogout && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45"
          onClick={() => setConfirmLogout(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-[430px] rounded-t-3xl bg-white px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-3 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-5 h-1.5 w-11 rounded-full bg-slate-200" />

            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-600 text-white shadow-[0_6px_18px_rgba(225,29,72,0.28)]">
              <LogOut size={24} />
            </span>

            <h2 className="mt-4 text-lg font-bold text-ink">
              {t("log_out_title")}
            </h2>
            <p className="mt-1 text-xs text-slate-500">{t("log_out_body")}</p>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-6 w-full rounded-2xl bg-rose-600 py-3.5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(225,29,72,0.22)] transition hover:bg-rose-700 active:scale-[0.99]"
            >
              {t("log_out")}
            </button>

            <button
              type="button"
              onClick={() => setConfirmLogout(false)}
              className="mt-3 w-full py-2 text-xs font-semibold text-brand-700 transition hover:opacity-80"
            >
              {t("stay_signed_in")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}