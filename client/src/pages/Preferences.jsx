import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  Info,
  MessageSquare,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const LANGUAGES = ["English", "Swahili"];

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

export default function Preferences() {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const [languageSheetOpen, setLanguageSheetOpen] = useState(false);

  const [pushOn, setPushOn] = useState(
    () => localStorage.getItem("pave_push") !== "false"
  );
  const [smsOn, setSmsOn] = useState(
    () => localStorage.getItem("pave_sms") === "true"
  );

  const selectLanguage = (lang) => {
    setLanguage(lang);
    setLanguageSheetOpen(false);
  };

  const togglePush = (val) => {
    setPushOn(val);
    localStorage.setItem("pave_push", String(val));
  };

  const toggleSms = (val) => {
    setSmsOn(val);
    localStorage.setItem("pave_sms", String(val));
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
          <h1 className="text-base font-bold tracking-tight">
            {t("preferences")}
          </h1>
        </div>
        <p className="relative mt-2.5 text-xs text-white/75">
          {t("preferences_subtitle")}
        </p>
      </header>

      <main className="mx-auto w-full max-w-[430px] space-y-5 px-4 pt-5">
        <div>
          <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {t("language_section")}
          </p>
          <button
            type="button"
            onClick={() => setLanguageSheetOpen(true)}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 text-left shadow-[0_2px_8px_rgba(16,35,58,0.04)] transition hover:bg-slate-50 active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-50 text-sky-700">
                <Globe size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">{t("app_language")}</p>
                <p className="text-xs text-slate-500">{language}</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-slate-400" />
          </button>
        </div>

        <div>
          <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {t("notifications_section")}
          </p>
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-brand-700">
                <Bell size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">
                  {t("push_notifications")}
                </p>
                <p className="text-xs text-slate-500">
                  {pushOn ? t("push_on_desc") : t("push_off_desc")}
                </p>
              </div>
            </div>
            <Toggle
              checked={pushOn}
              onChange={togglePush}
              label={t("push_notifications")}
            />
          </div>
        </div>

        <div>
          <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {t("communications_section")}
          </p>
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                <MessageSquare size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">{t("marketing_sms")}</p>
                <p className="text-xs text-slate-500">
                  {smsOn ? t("sms_on_desc") : t("sms_off_desc")}
                </p>
              </div>
            </div>
            <Toggle
              checked={smsOn}
              onChange={toggleSms}
              label={t("marketing_sms")}
            />
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-4 py-3.5 text-xs text-slate-700">
          <Info size={16} className="mt-0.5 shrink-0 text-sky-700" />
          <p className="leading-relaxed">{t("alerts_notice")}</p>
        </div>
      </main>

      {/* Change Language Bottom Sheet */}
      {languageSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45"
          onClick={() => setLanguageSheetOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-[430px] space-y-2.5 px-3 pb-[calc(1rem+env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="overflow-hidden rounded-2xl bg-white shadow-xl">
              <div className="border-b border-slate-100 py-3 text-center text-xs font-semibold text-slate-400">
                {t("change_language")}
              </div>
              <div className="divide-y divide-slate-100">
                {LANGUAGES.map((lang) => {
                  const selected = language === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => selectLanguage(lang)}
                      className={`flex w-full items-center justify-center gap-2 py-3.5 text-sm font-semibold transition hover:bg-slate-50 ${
                        selected ? "text-brand-700" : "text-ink"
                      }`}
                    >
                      <span>{lang}</span>
                      {selected && <Check size={16} strokeWidth={2.4} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLanguageSheetOpen(false)}
              className="w-full rounded-2xl bg-white py-3.5 text-sm font-bold text-ink shadow-xl transition hover:bg-slate-50"
            >
              {t("cancel")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}