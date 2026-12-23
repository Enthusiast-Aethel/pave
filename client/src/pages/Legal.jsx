import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function Legal() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [tab, setTab] = useState("privacy");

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
          <h1 className="text-base font-bold tracking-tight">{t("legal")}</h1>
        </div>
        <p className="relative mt-2.5 text-xs text-white/75">
          {t("legal_subtitle")}
        </p>
      </header>

      <main className="mx-auto w-full max-w-[430px] space-y-4 px-4 pt-4">
        <div className="flex items-center gap-1.5 rounded-2xl bg-slate-100/90 p-1">
          <button
            type="button"
            onClick={() => setTab("privacy")}
            className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              tab === "privacy"
                ? "bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-sm"
                : "text-slate-600 hover:text-ink"
            }`}
          >
            {t("privacy_policy")}
          </button>
          <button
            type="button"
            onClick={() => setTab("terms")}
            className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              tab === "terms"
                ? "bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-sm"
                : "text-slate-600 hover:text-ink"
            }`}
          >
            {t("terms_and_conditions")}
          </button>
        </div>

        <article className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 text-xs leading-relaxed text-slate-600 shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
          {tab === "privacy" ? (
            <>
              <h2 className="text-base font-bold text-ink">
                {t("privacy_notice")}
              </h2>
              <p>{t("privacy_intro")}</p>
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold text-ink">{t("your_rights")}</h3>
                <ul className="list-disc space-y-1 pl-4">
                  <li>{t("right_1")}</li>
                  <li>{t("right_2")}</li>
                  <li>{t("right_3")}</li>
                  <li>{t("right_4")}</li>
                </ul>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold text-ink">{t("how_we_use")}</h3>
                <p>{t("how_we_use_body")}</p>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-base font-bold text-ink">
                {t("terms_and_conditions")}
              </h2>
              <p>{t("terms_intro")}</p>
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold text-ink">
                  {t("account_resp")}
                </h3>
                <p>{t("account_resp_body")}</p>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold text-ink">
                  {t("service_changes")}
                </h3>
                <p>{t("service_changes_body")}</p>
              </div>
            </>
          )}
        </article>
      </main>
    </div>
  );
}