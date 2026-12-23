import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle, ChevronLeft, User } from "lucide-react";
import api from "../api";
import { useLanguage } from "../context/LanguageContext";
import { inputCls, labelCls } from "../utils/ui";

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [message, setMessage] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (!email.trim()) {
      setStatus("error");
      setMessage(t("err_enter_email_address"));
      return;
    }

    setStatus("loading");
    setMessage("");
    try {
      await api.post("/auth/forgot-password", { email });
      setStatus("success");
      setMessage(t("reset_sent_body"));
    } catch (err) {
      setStatus("error");
      setMessage(err.response?.data?.message || t("reset_send_error"));
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      {/* Compact Canopy Header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 px-5 pb-6 pt-[calc(1.25rem+env(safe-area-inset-top))] text-white">
        <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-4 -top-6 h-32 w-32 rounded-full border border-white/10" />

        <div className="relative flex items-center gap-2.5">
          <Link
            to="/login"
            aria-label={t("back_to_sign_in")}
            className="-ml-1.5 flex h-8 w-8 items-center justify-center rounded-full text-white/90 transition hover:bg-white/10"
          >
            <ChevronLeft size={20} />
          </Link>
          <h1 className="text-base font-bold tracking-tight">
            {t("reset_password_title")}
          </h1>
        </div>

        <p className="relative mt-2.5 text-xs text-white/75">
          {t("reset_password_sub")}
        </p>
      </header>

      {/* Flat Body */}
      <main className="mx-auto flex w-full max-w-[430px] flex-1 flex-col px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-5">
        {/* Account Type Card */}
        <div className="mb-5 flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-brand-700">
            <User size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {t("account_type")}
            </p>
            <p className="text-sm font-bold text-ink">{t("member")}</p>
          </div>
        </div>

        {status === "success" ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-4">
              <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
              <div className="text-xs">
                <p className="font-bold text-ink">{t("reset_sent_title")}</p>
                <p className="mt-0.5 text-slate-600">{message}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStatus("idle");
                setMessage("");
              }}
              className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 text-xs font-semibold text-ink transition hover:bg-slate-50"
            >
              {t("send_another_link")}
            </button>

            <Link
              to="/login"
              className="flex w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3.5 text-xs font-bold uppercase tracking-wide text-white shadow-[0_6px_16px_rgba(16,35,58,0.18)]"
            >
              {t("back_to_sign_in")}
            </Link>
          </div>
        ) : (
          <form onSubmit={submit}>
            <label className={labelCls}>{t("email_address")}</label>
            <input
              type="email"
              className={`${inputCls} mb-4 rounded-xl border-slate-200 bg-white focus:border-brand-700 focus:ring-2 focus:ring-brand-100`}
              value={email}
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              disabled={status === "loading"}
            />

            {message && (
              <p className="mb-3 flex items-center gap-1.5 text-xs font-medium text-rose-600">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={status === "loading"}
              className="mt-1 w-full rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3.5 text-xs font-bold uppercase tracking-wide text-white shadow-[0_6px_16px_rgba(16,35,58,0.18)] transition active:scale-[0.99] disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
            >
              {status === "loading" ? t("sending") : t("proceed")}
            </button>
          </form>
        )}

        <div className="mt-7 text-xs">
          <p className="text-slate-500">{t("remember_password")}</p>
          <Link
            to="/login"
            className="mt-0.5 inline-block font-semibold text-brand-700 underline underline-offset-2"
          >
            {t("sign_in_link")}
          </Link>
        </div>
      </main>
    </div>
  );
}