import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronLeft, Eye, EyeOff } from "lucide-react";
import api from "../api";
import { useLanguage } from "../context/LanguageContext";

function PasswordCard({
  label,
  placeholder,
  value,
  onChange,
  show,
  onToggleShow,
  showLabel,
  hideLabel,
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </label>
      <div className="mt-1 flex items-center gap-2">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm font-medium text-ink outline-none placeholder:text-slate-400"
        />
        <button
          type="button"
          onClick={onToggleShow}
          aria-label={show ? hideLabel : showLabel}
          className="shrink-0 p-1 text-slate-400 transition hover:text-slate-600"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export default function ChangePassword() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const checks = useMemo(() => {
    const lengthOk = newPassword.length >= 8;
    const caseOk = /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword);
    const numberOk = /\d/.test(newPassword);
    const matchOk = Boolean(newPassword) && newPassword === confirmPassword;
    return { lengthOk, caseOk, numberOk, matchOk };
  }, [newPassword, confirmPassword]);

  const canSubmit =
    currentPassword.trim().length > 0 &&
    checks.lengthOk &&
    checks.caseOk &&
    checks.numberOk &&
    checks.matchOk &&
    !saving;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    setError("");
    setSuccess("");
    setSaving(true);
    try {
      await api.put("/auth/change-password", {
        currentPassword,
        newPassword,
      });
      setSuccess(t("password_updated"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => navigate(-1), 900);
    } catch (err) {
      setError(err.response?.data?.message || t("password_update_error"));
    } finally {
      setSaving(false);
    }
  }

  const pills = [
    { label: t("rule_length"), ok: checks.lengthOk },
    { label: t("rule_case"), ok: checks.caseOk },
    { label: t("rule_number"), ok: checks.numberOk },
    { label: t("rule_match"), ok: checks.matchOk },
  ];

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
            {t("change_your_password")}
          </h1>
        </div>
        <p className="relative mt-2.5 text-xs text-white/75">
          {t("change_your_password_sub")}
        </p>
      </header>

      <main className="mx-auto w-full max-w-[430px] px-4 pt-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          <PasswordCard
            label={t("old_password")}
            placeholder={t("old_password_placeholder")}
            value={currentPassword}
            onChange={setCurrentPassword}
            show={showCurrent}
            onToggleShow={() => setShowCurrent((s) => !s)}
            showLabel={t("show")}
            hideLabel={t("hide")}
          />

          <PasswordCard
            label={t("new_password")}
            placeholder={t("new_password_placeholder")}
            value={newPassword}
            onChange={setNewPassword}
            show={showNew}
            onToggleShow={() => setShowNew((s) => !s)}
            showLabel={t("show")}
            hideLabel={t("hide")}
          />

          <PasswordCard
            label={t("confirm_new_password")}
            placeholder={t("confirm_new_password_placeholder")}
            value={confirmPassword}
            onChange={setConfirmPassword}
            show={showConfirm}
            onToggleShow={() => setShowConfirm((s) => !s)}
            showLabel={t("show")}
            hideLabel={t("hide")}
          />

          {/* Requirement Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {pills.map((pill) => (
              <span
                key={pill.label}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  pill.ok
                    ? "bg-emerald-50 text-brand-700 ring-1 ring-emerald-200/80"
                    : "bg-white text-slate-500 ring-1 ring-slate-200/80"
                }`}
              >
                {pill.ok && <Check size={12} strokeWidth={2.5} />}
                {pill.label}
              </span>
            ))}
          </div>

          {error && (
            <p className="pt-1 text-xs font-medium text-rose-600">{error}</p>
          )}
          {success && (
            <p className="pt-1 text-xs font-semibold text-brand-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-4 w-full rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-[0_6px_16px_rgba(16,35,58,0.18)] transition active:scale-[0.99] disabled:bg-slate-200 disabled:bg-none disabled:text-slate-400 disabled:shadow-none"
          >
            {saving ? t("updating") : t("update")}
          </button>
        </form>
      </main>
    </div>
  );
}