import { Link } from "react-router-dom";
import { ArrowRight, Globe, Info, ShieldCheck, Wallet } from "lucide-react";

export default function Welcome() {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      {/* Compact Flat Canopy Header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 px-5 pb-6 pt-[calc(1.25rem+env(safe-area-inset-top))] text-white">
        <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-4 -top-6 h-32 w-32 rounded-full border border-white/10" />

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

        <h1 className="relative mt-6 text-2xl font-bold tracking-tight">
          Welcome
        </h1>
      </header>

      {/* Flat Body */}
      <main className="mx-auto flex w-full max-w-[430px] flex-1 flex-col px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-5">
        {/* Account Card */}
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-4 shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-brand-700">
            <Wallet size={19} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Personal Finance
            </p>
            <p className="mt-0.5 text-sm font-bold text-ink">
              PAVE ACCOUNT
            </p>
          </div>
          <ShieldCheck size={18} className="shrink-0 text-emerald-600" />
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-600">
          Plan your monthly budget, track bills, and monitor your savings in one
          simple place.
        </p>

        {/* Primary Actions */}
        <div className="mt-7 space-y-3">
          <Link
            to="/login"
            className="flex w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-[0_6px_16px_rgba(16,35,58,0.18)] transition active:scale-[0.99]"
          >
            Sign In
          </Link>

          <Link
            to="/register"
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white py-3.5 text-sm font-semibold text-ink transition hover:bg-slate-50 active:scale-[0.99]"
          >
            Create an Account <ArrowRight size={16} />
          </Link>
        </div>

        {/* Utility Text Links */}
        <div className="mt-7 space-y-4 text-xs">
          <div>
            <p className="text-slate-500">Forgot your password?</p>
            <Link
              to="/forgot-password"
              className="mt-0.5 inline-block font-semibold text-brand-700 underline underline-offset-2"
            >
              Reset your account password
            </Link>
          </div>

          <div>
            <p className="text-slate-500">New to Pave?</p>
            <Link
              to="/register"
              className="mt-0.5 inline-block font-semibold text-brand-700 underline underline-offset-2"
            >
              Open a free Pave account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}