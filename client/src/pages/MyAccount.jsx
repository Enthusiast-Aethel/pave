import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Eye, EyeOff, Info } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

function getInitials(name = "Pave User") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || "")
    .join("");
}

function maskValue(value, revealed) {
  if (!value) return "—";
  if (revealed) return value;
  if (value.includes("@")) {
    const [local, domain] = value.split("@");
    return `${local.slice(0, 3)}•••••@${domain.slice(0, 2)}•••.com`;
  }
  if (value.length <= 4) return "••••";
  return `${value.slice(0, 2)}••••${value.slice(-2)}`;
}

export default function MyAccount() {
  const { user } = useAuth();
  const { t, isSwahili } = useLanguage();
  const navigate = useNavigate();
  const [tab, setTab] = useState("personal");
  const [showDetails, setShowDetails] = useState(false);

  const tabs = [
    { id: "personal", label: t("tab_personal") },
    { id: "beneficiaries", label: t("tab_beneficiaries") },
    { id: "bank", label: t("tab_bank") },
  ];

  const fullName = user?.name || "Pave Member";
  const email = user?.email || "member@example.com";
  const phone = user?.phone || "+254 7•• ••• •••";
  const idNumber = user?.idNumber || "39••••72";
  const memberNo = user?.memberNo || "46382";
  const joined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(isSwahili ? "sw-KE" : "en-KE", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : isSwahili
    ? "Mei 2026"
    : "May 2026";

  const personalRows = [
    { label: t("full_name"), value: fullName },
    { label: t("id_number"), value: maskValue(idNumber, showDetails) },
    { label: t("phone"), value: showDetails ? phone : maskValue(phone, false) },
    { label: t("email_address"), value: maskValue(email, showDetails) },
    { label: t("physical_address"), value: user?.address || "Ugunja" },
    { label: t("member_type"), value: t("single_member") },
    { label: t("member_since"), value: joined },
  ];

  return (
    <div className="min-h-dvh bg-surface pb-28">
      {/* Canopy Header with Avatar */}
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
            {t("my_account")}
          </h1>
        </div>

        <div className="relative mt-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-[#10233a]">
              {getInitials(fullName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{fullName}</p>
              <p className="text-xs text-white/70">
                {t("member_no")} {memberNo}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowDetails((s) => !s)}
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 transition hover:bg-white/20"
          >
            {showDetails ? <EyeOff size={14} /> : <Eye size={14} />}
            {showDetails ? t("hide") : t("show")}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[430px] space-y-4 px-4 pt-4">
        {/* Segmented Tabs */}
        <div className="flex items-center gap-1.5 rounded-2xl bg-slate-100/90 p-1">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex-1 rounded-xl px-2 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-sm"
                    : "text-slate-600 hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {tab === "personal" && (
          <>
            <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
              <ul className="divide-y divide-slate-100">
                {personalRows.map((row) => (
                  <li
                    key={row.label}
                    className="flex items-center justify-between gap-4 px-4 py-3.5 text-xs"
                  >
                    <span className="text-slate-500">{row.label}</span>
                    <span className="text-right font-semibold text-ink">
                      {row.value}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flex items-start gap-2.5 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-4 py-3.5 text-xs text-slate-700">
              <Info size={16} className="mt-0.5 shrink-0 text-sky-700" />
              <p className="leading-relaxed">{t("edit_details_notice")}</p>
            </div>
          </>
        )}

        {tab === "beneficiaries" && (
          <section className="rounded-2xl border border-slate-200/80 bg-white px-4 py-8 text-center shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
            <p className="text-sm font-semibold text-ink">
              {t("no_beneficiaries")}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {t("no_beneficiaries_sub")}
            </p>
          </section>
        )}

        {tab === "bank" && (
          <section className="rounded-2xl border border-slate-200/80 bg-white px-4 py-8 text-center shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
            <p className="text-sm font-semibold text-ink">{t("no_bank")}</p>
            <p className="mt-1 text-xs text-slate-500">{t("no_bank_sub")}</p>
          </section>
        )}
      </main>
    </div>
  );
}