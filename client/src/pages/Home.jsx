import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  LogOut,
  PiggyBank,
  PieChart,
  Shield,
  SlidersHorizontal,
  TrendingUp,
  User,
} from "lucide-react";
import api from "../api";
import { money } from "../utils/format";
import useSettings from "../hooks/useSettings";
import { useLogoutSheet } from "../context/LogoutContext";
import NotificationBell from "../components/NotificationBell";

const MASK = "******";

function timeGreeting() {
  const h = new Date().getHours();
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}

function formatNumber(n, hide) {
  if (hide) return MASK;
  return n.toLocaleString("en-KE");
}

function formatShortDate(raw) {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name) {
  const parts = (name || "P").trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return parts[0].charAt(0).toUpperCase();
}

function rowStyle(type) {
  if (type === "Income") {
    return {
      icon: ArrowDownLeft,
      bg: "bg-emerald-100",
      color: "text-emerald-700",
      badge: "bg-emerald-50 text-emerald-700",
      sign: "+",
    };
  }
  if (type === "Savings") {
    return {
      icon: PiggyBank,
      bg: "bg-sky-100",
      color: "text-sky-700",
      badge: "bg-sky-50 text-sky-700",
      sign: "",
    };
  }
  return {
    icon: ArrowUpRight,
    bg: "bg-amber-100",
    color: "text-amber-700",
    badge: "bg-slate-100 text-slate-600",
    sign: "-",
  };
}

export default function Home() {
  const navigate = useNavigate();
  const settings = useSettings();
  const { openLogoutSheet } = useLogoutSheet();
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [hideAmounts, setHideAmounts] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [canopyHeight, setCanopyHeight] = useState(0);
  const [activeSlide, setActiveSlide] = useState(0);
  const canopyRef = useRef(null);

  const now = new Date();
  const monthName = now.toLocaleString("en-KE", { month: "long", year: "numeric" });

  useEffect(() => {
    const params = { year: now.getFullYear(), month: now.getMonth() + 1 };
    api.get("/transactions/summary", { params }).then((r) => setSummary(r.data));
    api.get("/transactions", { params }).then((r) => setRecent(r.data.slice(0, 4)));
  }, []);

  useLayoutEffect(() => {
    const el = canopyRef.current;
    if (!el) return;
    const measure = () => setCanopyHeight(el.getBoundingClientRect().height);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleLogoutClick = () => {
    setPopupOpen(false);
    openLogoutSheet();
  };

  const displayName = settings?.userName || "there";
  const initials = getInitials(settings?.userName);
  const s = summary || { Income: 0, Expenses: 0, Savings: 0, toAllocate: 0 };
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
  const safeToSpend = s.toAllocate > 0 ? Math.round(s.toAllocate / daysLeft) : 0;
  const allocatedPct =
    s.Income > 0
      ? Math.max(0, Math.min(100, Math.round(((s.Expenses + s.Savings) / s.Income) * 100)))
      : 0;

  return (
    <div className="min-h-screen bg-surface pb-6">
      {/* Pinned Canopy */}
      <div
        ref={canopyRef}
        className="fixed left-1/2 top-0 z-30 w-full max-w-[430px] -translate-x-1/2 bg-surface pb-3"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[196px] overflow-hidden bg-gradient-to-tl from-[#10233a] via-[#173b51] to-brand-900">
          <div className="absolute -right-14 -top-16 h-48 w-48 rounded-full border border-white/10" />
          <div className="absolute -right-6 -top-8 h-32 w-32 rounded-full border border-white/10" />
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/[0.06]" />
        </div>

        {/* Header */}
        <header className="relative z-10 flex items-center justify-between px-4 pb-3 pt-[calc(1rem+env(safe-area-inset-top))] text-white">
          <div
            className="flex cursor-pointer items-center gap-2.5"
            onClick={() => setPopupOpen(true)}
          >
            <div className="relative">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-sm font-bold text-white ring-1 ring-white/20 backdrop-blur-sm">
                {(settings?.userName || "P").trim().charAt(0).toUpperCase()}
              </span>
              <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-brand-700 ring-2 ring-[#10233a]">
                <ChevronDown size={11} strokeWidth={2.2} />
              </span>
            </div>
            <div>
              <p className="text-[11px] font-medium leading-tight text-white/75">
                {timeGreeting()},
              </p>
              <h1 className="text-base font-bold leading-tight text-white">
                {displayName}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-center text-white [&>button]:!border-0 [&>button]:!bg-transparent [&>button]:!p-2 [&>button]:!text-white [&>button]:!shadow-none [&>button]:!ring-0 [&>a]:!border-0 [&>a]:!bg-transparent [&>a]:!p-2 [&>a]:!text-white [&>a]:!shadow-none [&>a]:!ring-0 [&_svg]:!stroke-white [&_svg]:!text-white">
            <NotificationBell />
          </div>
        </header>

        {/* Floating Hero Card */}
        <div className="relative z-10 px-4">
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 p-5 text-white shadow-[0_2px_8px_rgba(16,35,58,0.1)] ring-1 ring-white/10">
            <div className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-1 -top-6 h-32 w-32 rounded-full border border-white/10" />

            <div className="relative mb-4 flex items-center justify-between">
              <p className="text-xs font-medium text-white/70">
                Monthly snapshot · {monthName}
              </p>
              <button
                onClick={() => setHideAmounts((h) => !h)}
                className="p-1.5 text-white/90 transition hover:text-white active:scale-95"
                aria-label={hideAmounts ? "Show amounts" : "Hide amounts"}
              >
                {hideAmounts ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="relative flex items-baseline justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-white/70">Left to allocate</p>
                <p className="mt-0.5 text-xs text-white/65">
                  of {hideAmounts ? `KES ${MASK}` : money(s.Income)} income
                </p>
              </div>
              <p className="text-xl font-bold tracking-tight tabular-nums sm:text-2xl">
                KES {formatNumber(s.toAllocate, hideAmounts)}
              </p>
            </div>

            <div className="relative mt-4 grid grid-cols-2 gap-3">
              <Stat label="Income" value={s.Income} icon={ArrowDownLeft} hide={hideAmounts} />
              <Stat label="Expenses" value={s.Expenses} icon={ArrowUpRight} hide={hideAmounts} />
            </div>
          </section>
        </div>
      </div>

      {/* Scrollable Body */}
      <div
        style={{ paddingTop: canopyHeight ? `${canopyHeight + 8}px` : undefined }}
        className="space-y-4 px-4 pt-2"
      >
        {/* Quick Actions Card */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Quick actions</h2>
            <Link to="/statement" className="text-xs font-semibold text-brand-700">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <QuickAction
              to="/transactions/add?type=Expenses"
              label="Expense"
              icon={ArrowUpRight}
              color="text-orange-600"
              bg="bg-orange-50"
            />
            <QuickAction
              to="/transactions/add?type=Income"
              label="Income"
              icon={ArrowDownLeft}
              color="text-blue-600"
              bg="bg-blue-50"
            />
            <QuickAction
              to="/transactions/add?type=Savings"
              label="Savings"
              icon={PiggyBank}
              color="text-emerald-600"
              bg="bg-emerald-50"
            />
            <QuickAction
              to="/budget"
              label="Budget Plan"
              icon={PieChart}
              color="text-teal-600"
              bg="bg-teal-50"
            />
          </div>
        </section>

        {/* Safe to Spend Today */}
        <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Shield size={20} />
              </span>
              <div>
                <p className="text-xs font-medium text-emerald-700">Safe to spend today</p>
                <p className="text-[11px] text-emerald-600">
                  {daysLeft} day{daysLeft !== 1 ? "s" : ""} left this month
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold tabular-nums text-emerald-700 sm:text-xl">
                KES {formatNumber(safeToSpend, hideAmounts)}
              </p>
              <p className="text-xs text-emerald-600">/ day</p>
            </div>
          </div>
        </section>

        {/* Explore & Discover — Minimal Single Card + Dots */}
        <section className="space-y-2.5">
          <div className="px-1">
            <h2 className="text-sm font-bold text-ink">Explore & discover</h2>
          </div>

          {activeSlide === 0 ? (
            <Link
              to="/insights"
              className="relative block overflow-hidden rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 p-4 text-white shadow-[0_2px_8px_rgba(16,35,58,0.1)] transition active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                  <TrendingUp size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold tracking-tight">
                    Budget Health & Insights
                  </p>
                  <p className="truncate text-xs text-white/70">
                    Spending patterns, top categories & forecast
                  </p>
                </div>
              </div>
            </Link>
          ) : (
            <Link
              to="/budget"
              className="relative block overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 text-ink shadow-[0_2px_8px_rgba(16,35,58,0.05)] transition active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <PieChart size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold tracking-tight text-ink">
                    Monthly Budget Plan
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {s.Income > 0
                      ? `${allocatedPct}% of income allocated this month`
                      : "Set category limits for this month"}
                  </p>
                </div>
              </div>
            </Link>
          )}

          {/* Dot Indicators */}
          <div className="flex items-center justify-center gap-1.5 pt-0.5">
            {[0, 1].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Show slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeSlide === idx
                    ? "w-5 bg-brand-700"
                    : "w-1.5 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
        </section>

        {/* Recent Transactions Card */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.06)]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Recent Transactions</h2>
            <Link to="/statement" className="text-xs font-semibold text-brand-700">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              Nothing yet this month.
            </p>
          ) : (
            <div
              className={`space-y-2.5 transition-all duration-300 ${
                hideAmounts
                  ? "blur-[6px] opacity-80 select-none pointer-events-none"
                  : ""
              }`}
              aria-hidden={hideAmounts}
            >
              {recent.map((t) => {
                const style = rowStyle(t.type);
                const FallbackIcon = style.icon;
                const categoryIcon =
                  t.categoryIcon || t.icon || t.categoryEmoji || null;

                return (
                  <button
                    key={t._id}
                    type="button"
                    onClick={() => navigate(`/transactions/add/${t._id}`)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl bg-slate-50/90 px-3.5 py-3 text-left transition hover:bg-slate-100/80"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${style.bg} ${style.color}`}
                      >
                        {categoryIcon ? (
                          <span className="text-base leading-none">{categoryIcon}</span>
                        ) : (
                          <FallbackIcon size={18} strokeWidth={2.1} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold uppercase tracking-wide text-ink">
                          {t.category || t.type}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {formatShortDate(t.date)}
                          {t.notes ? ` · ${t.notes}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-xs font-bold tabular-nums text-ink">
                        {hideAmounts
                          ? `KES ${MASK}`
                          : `${style.sign}${money(t.amount || 0)}`}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded-2xl px-2 py-0.5 text-[10px] font-semibold ${style.badge}`}
                      >
                        {t.type || "Recorded"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Minimal Account Bottom Sheet */}
      {popupOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45"
          onClick={() => setPopupOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-[430px] rounded-t-2xl bg-white px-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Handle Pill */}
            <div className="mx-auto mb-5 h-1.5 w-11 rounded-full bg-slate-200" />

            {/* User Header */}
            <div className="flex items-center gap-3.5 pb-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-700">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink">{displayName}</p>
                <p className="truncate text-xs text-slate-500">
                  Member · Pave Account
                </p>
              </div>
            </div>

            {/* Clean Divided Menu List */}
            <div className="divide-y divide-slate-100 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setPopupOpen(false);
                  navigate("/profile");
                }}
                className="flex w-full items-center gap-3.5 py-3.5 text-left transition hover:bg-slate-50/80 active:scale-[0.99]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                  <User size={18} />
                </span>
                <span className="flex-1 text-sm font-semibold text-ink">
                  My Profile
                </span>
                <ChevronRight size={16} className="text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setPopupOpen(false);
                  navigate("/settings");
                }}
                className="flex w-full items-center gap-3.5 py-3.5 text-left transition hover:bg-slate-50/80 active:scale-[0.99]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                  <SlidersHorizontal size={18} />
                </span>
                <span className="flex-1 text-sm font-semibold text-ink">
                  Settings
                </span>
                <ChevronRight size={16} className="text-slate-400" />
              </button>

              <button
                type="button"
                onClick={handleLogoutClick}
                className="flex w-full items-center gap-3.5 py-3.5 text-left transition hover:bg-rose-50/60 active:scale-[0.99]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <LogOut size={18} />
                </span>
                <span className="flex-1 text-sm font-semibold text-rose-600">
                  Log Out
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, icon: Icon, hide }) {
  return (
    <div className="min-w-0 rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
      <div className="flex items-center gap-1.5 text-white/70">
        <Icon size={13} />
        <p className="truncate text-[10px] font-medium">{label}</p>
      </div>
      <p className="mt-1 truncate text-xs font-bold tabular-nums">
        KES {formatNumber(value, hide)}
      </p>
    </div>
  );
}

function QuickAction({ to, label, icon: Icon, color, bg }) {
  return (
    <Link
      to={to}
      className="flex min-w-0 flex-col items-center gap-2.5 text-center transition hover:-translate-y-0.5"
    >
      <span
        className={`flex h-14 w-14 items-center justify-center rounded-full shadow-sm ${bg} ${color}`}
      >
        <Icon size={24} strokeWidth={2} />
      </span>
      <span className="text-xs font-semibold leading-tight text-slate-700">
        {label}
      </span>
    </Link>
  );
}