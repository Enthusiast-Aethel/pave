import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Globe, Info, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { inputCls, labelCls } from "../utils/ui";

export default function Auth({ mode = "login" }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (isRegister && !form.name.trim()) return setError(t("err_enter_name"));
    if (!form.email.trim()) return setError(t("err_enter_email"));
    if (isRegister && form.password.length < 8)
      return setError(t("err_password_min"));
    if (!form.password) return setError(t("err_enter_password"));

    setBusy(true);
    try {
      if (isRegister) await register(form.name, form.email, form.password);
      else await login(form.email, form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || t("err_server"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      {/* Compact Flat Canopy Header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 px-5 pb-6 pt-[calc(1.25rem+env(safe-area-inset-top))] text-white">
        <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-4 -top-6 h-32 w-32 rounded-full border border-white/10" />

        {/* Brand Row */}
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-sm font-bold ring-1 ring-white/20">
              P
            </span>
            <span className="text-base font-bold tracking-tight">Pave</span>
          </div>

          <div className="flex items-center gap-2 text-white/75">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
              <Globe size={15} />
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
              <Info size={15} />
            </span>
          </div>
        </div>

        {/* Title Row */}
        <div className="relative mt-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            {isRegister ? t("create_account") : t("sign_in")}
          </h1>
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/80 ring-1 ring-white/15">
            KES
          </span>
        </div>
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
            <p className="text-sm font-bold text-ink">
              {isRegister ? t("new_member") : t("member")}
            </p>
          </div>
        </div>

        <form onSubmit={submit}>
          {isRegister && (
            <>
              <label className={labelCls}>{t("your_name")}</label>
              <input
                className={`${inputCls} rounded-xl border-slate-200 bg-white focus:border-brand-700 focus:ring-2 focus:ring-brand-100`}
                value={form.name}
                autoComplete="name"
                onChange={(e) => set("name", e.target.value)}
              />
            </>
          )}

          <label className={labelCls}>{t("email")}</label>
          <input
            className={`${inputCls} rounded-xl border-slate-200 bg-white focus:border-brand-700 focus:ring-2 focus:ring-brand-100`}
            type="email"
            value={form.email}
            autoComplete="email"
            onChange={(e) => set("email", e.target.value)}
          />

          <label className={labelCls}>{t("password")}</label>
          <div className="relative mb-4 mt-1">
            <input
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm text-ink outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
              type={show ? "text" : "password"}
              value={form.password}
              autoComplete={isRegister ? "new-password" : "current-password"}
              onChange={(e) => set("password", e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-label={show ? t("hide") : t("show")}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {isRegister && (
            <p className="-mt-2 mb-4 text-[11px] text-slate-400">
              {t("password_hint")}
            </p>
          )}

          {!isRegister && (
            <p className="mb-4 text-left">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                {t("forgot_password")}
              </Link>
            </p>
          )}

          {error && (
            <p className="mb-3 text-xs font-medium text-rose-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-2 w-full rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-[0_6px_16px_rgba(16,35,58,0.18)] transition active:scale-[0.99] disabled:opacity-60"
          >
            {busy
              ? t("please_wait")
              : isRegister
              ? t("create_account")
              : t("sign_in")}
          </button>
        </form>

        {/* Secondary Links */}
        <div className="mt-7 space-y-4 text-xs">
          <div>
            <p className="text-slate-500">
              {isRegister
                ? t("already_have_account")
                : t("dont_have_account")}
            </p>
            <Link
              to={isRegister ? "/login" : "/register"}
              className="mt-0.5 inline-block font-semibold text-brand-700 underline underline-offset-2"
            >
              {isRegister ? t("sign_in_link") : t("create_account_link")}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}