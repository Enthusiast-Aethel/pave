import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Target,
  TrendingUp,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import api from "../api";
import ScreenHeader from "../components/ScreenHeader";
import { money } from "../utils/format";

const MASK = "******";

function monthLabel(year, month) {
  return new Date(year, month - 1, 1).toLocaleString("en-KE", {
    month: "long",
    year: "numeric",
  });
}

function formatMoney(value, hide) {
  return hide ? `KES ${MASK}` : money(value || 0);
}

function scoreMeta(score) {
  if (score >= 75) return { label: "Strong", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
  if (score >= 50) return { label: "Fair", cls: "bg-amber-50 text-amber-700 ring-amber-200" };
  return { label: "Needs focus", cls: "bg-rose-50 text-rose-700 ring-rose-200" };
}

function InsightsSkeleton() {
  return (
    <div className="space-y-4 px-4 pb-24 pt-[calc(1rem+env(safe-area-inset-top)+60px)]">
      <div className="h-12 animate-pulse rounded-2xl bg-slate-200/80" />
      <div className="h-52 animate-pulse rounded-2xl bg-slate-200/80" />
      <div className="h-24 animate-pulse rounded-2xl bg-slate-200/80" />
      <div className="h-44 animate-pulse rounded-2xl bg-slate-200/80" />
    </div>
  );
}

export default function Insights() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const [cursor, setCursor] = useState({ year: currentYear, month: currentMonth });
  const [insights, setInsights] = useState(null);
  const [healthScore, setHealthScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hideAmounts, setHideAmounts] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all"); // all | up | down

  const isCurrentMonth =
    cursor.year === currentYear && cursor.month === currentMonth;

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = { year: cursor.year, month: cursor.month };
    Promise.all([
      api.get("/settings/insights", { params }).then((r) => r.data).catch(() => null),
      api.get("/settings/health-score", { params }).then((r) => r.data).catch(() => null),
    ])
      .then(([i, h]) => {
        if (!active) return;
        setInsights(i);
        setHealthScore(h);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [cursor.year, cursor.month]);

  const shiftMonth = (delta) =>
    setCursor(({ year, month }) => {
      const d = new Date(year, month - 1 + delta, 1);
      const next = { year: d.getFullYear(), month: d.getMonth() + 1 };
      if (
        next.year > currentYear ||
        (next.year === currentYear && next.month > currentMonth)
      ) {
        return { year, month };
      }
      return next;
    });

  const breakdown = useMemo(() => {
    const b = healthScore?.breakdown || {};
    return [
      { key: "ruleAdherence", label: "Budget adherence", icon: Target, value: b.ruleAdherence ?? 0 },
      { key: "savingsRate", label: "Savings rate", icon: TrendingUp, value: b.savingsRate ?? 0 },
      { key: "emergencyFund", label: "Emergency fund", icon: ShieldCheck, value: b.emergencyFund ?? 0 },
      { key: "debtToAsset", label: "Debt to asset", icon: Wallet, value: b.debtToAsset ?? 0 },
    ];
  }, [healthScore]);

  const lowestDriver = useMemo(() => {
    if (!breakdown.length) return null;
    return [...breakdown].sort((a, b) => a.value - b.value)[0];
  }, [breakdown]);

  const filteredCategories = useMemo(() => {
    const list = insights?.categoryInsights || [];
    if (categoryFilter === "up") return list.filter((c) => c.pct > 0);
    if (categoryFilter === "down") return list.filter((c) => c.pct <= 0);
    return list;
  }, [insights, categoryFilter]);

  if (loading) {
    return (
      <>
        <ScreenHeader
          title="Insights"
          rightSlot={
            <button
              type="button"
              onClick={() => setHideAmounts((h) => !h)}
              className="p-1.5 text-white/90 transition hover:text-white active:scale-95"
              aria-label={hideAmounts ? "Show amounts" : "Hide amounts"}
            >
              <span className="hidden sm:inline">
                {hideAmounts ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </button>
          }
        />
        <InsightsSkeleton />
      </>
    );
  }

  const score = Math.max(0, Math.min(100, Number(healthScore?.score ?? 0)));
  const badge = scoreMeta(score);
  const circumference = 2 * Math.PI * 46;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const currIncome = Number(insights?.currIncome ?? 0);
  const forecast = Number(insights?.forecast ?? 0);
  const dailyAverage = Number(insights?.dailyAverage ?? 0);
  const safeToSpendDaily = Number(insights?.safeToSpendDaily ?? 0);
  const daysLeft = Number(insights?.daysLeft ?? 0);

  const rawOverspend =
    typeof insights?.overspendForecast === "number"
      ? insights.overspendForecast
      : forecast - currIncome;
  const isOverBudget = rawOverspend > 0;
  const positionDelta = Math.abs(currIncome - forecast);
  const pacePct =
    currIncome > 0 ? Math.min(100, Math.round((forecast / currIncome) * 100)) : 0;

  const maxMerchant = Math.max(
    1,
    ...(insights?.topMerchants || []).map((m) => Number(m.amount || 0))
  );

  const hasAnyData =
    Boolean(healthScore) ||
    Boolean(insights) ||
    Boolean(insights?.categoryInsights?.length) ||
    Boolean(insights?.topMerchants?.length);

  return (
    <div className="space-y-4 px-4 pb-24 pt-[calc(1rem+env(safe-area-inset-top)+60px)]">
      <ScreenHeader
        title="Insights"
        rightSlot={
          <button
            type="button"
            onClick={() => setHideAmounts((h) => !h)}
            className="p-1.5 text-white/90 transition hover:text-white active:scale-95"
            aria-label={hideAmounts ? "Show amounts" : "Hide amounts"}
          >
            {hideAmounts ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        }
      />

      {/* Month Stepper */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-2 py-1.5 shadow-sm">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label="Previous month"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-brand-700 transition hover:bg-brand-50 active:scale-95"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-sm font-semibold text-ink">
          {monthLabel(cursor.year, cursor.month)}
        </span>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          disabled={isCurrentMonth}
          aria-label="Next month"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-brand-700 transition hover:bg-brand-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Financial Health Score */}
      {healthScore && (
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Target size={20} />
              </span>
              <div>
                <h2 className="text-sm font-bold text-ink">Financial Health Score</h2>
                <p className="text-[11px] text-slate-500">
                  Budget, savings, emergency fund & debt ratio
                </p>
              </div>
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${badge.cls}`}
            >
              {badge.label}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 112 112">
                <circle
                  cx="56"
                  cy="56"
                  r="46"
                  stroke="#e2e8f0"
                  strokeWidth="9"
                  fill="none"
                />
                <circle
                  cx="56"
                  cy="56"
                  r="46"
                  stroke="#0f6b4a"
                  strokeWidth="9"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              </svg>
              <span className="absolute text-2xl font-bold tabular-nums text-ink">
                {score}%
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-2.5">
              {breakdown.map((b) => {
                const Icon = b.icon;
                return (
                  <div key={b.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex min-w-0 items-center gap-1.5 font-medium text-slate-600">
                        <Icon size={13} className="shrink-0 text-brand-700" />
                        <span className="truncate">{b.label}</span>
                      </span>
                      <span className="shrink-0 font-bold tabular-nums text-brand-700">
                        {b.value}%
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-700 transition-all duration-500"
                        style={{ width: `${Math.max(0, Math.min(100, b.value))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {lowestDriver && (
            <p className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
              <strong className="font-semibold text-ink">Top lever:</strong>{" "}
              Improving <span className="font-semibold">{lowestDriver.label.toLowerCase()}</span>{" "}
              ({lowestDriver.value}%) will lift your score fastest.
            </p>
          )}
        </section>
      )}

      {/* Safe to Spend Today */}
      {insights && (
        <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Target size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-emerald-800">Safe to spend today</p>
                <p className="truncate text-xs text-emerald-700/80">
                  {daysLeft} day{daysLeft !== 1 ? "s" : ""} left this month
                </p>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-xl font-bold tabular-nums text-emerald-700">
                {formatMoney(safeToSpendDaily, hideAmounts)}
              </p>
              <p className="text-[11px] text-emerald-700/80">/ day</p>
            </div>
          </div>
        </section>
      )}

      {/* Month-End Forecast */}
      {insights && (
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <TrendingUp size={20} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-ink">Month-End Forecast</h2>
              <p className="text-[11px] text-slate-500">
                Projected from your daily spending pace
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <MetricTile
              label="Daily average"
              value={formatMoney(dailyAverage, hideAmounts)}
            />
            <MetricTile
              label="Projected total"
              value={formatMoney(forecast, hideAmounts)}
            />
            <MetricTile
              label="Income"
              value={formatMoney(currIncome, hideAmounts)}
              valueClass="text-brand-700"
            />
            <MetricTile
              label={isOverBudget ? "Projected deficit" : "Projected surplus"}
              value={`${isOverBudget ? "-" : "+"}${formatMoney(positionDelta, hideAmounts)}`}
              valueClass={isOverBudget ? "text-rose-600" : "text-emerald-700"}
            />
          </div>

          {currIncome > 0 && (
            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                <span>Forecast vs. income</span>
                <span className="tabular-nums text-slate-700">{pacePct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isOverBudget ? "bg-rose-500" : "bg-brand-700"
                  }`}
                  style={{ width: `${pacePct}%` }}
                />
              </div>
            </div>
          )}

          {isOverBudget && (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-600">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>
                At this pace you&apos;ll overspend by{" "}
                <strong className="tabular-nums">
                  {formatMoney(rawOverspend, hideAmounts)}
                </strong>{" "}
                this month.
              </span>
            </p>
          )}
        </section>
      )}

      {/* Category Changes */}
      {insights?.categoryInsights?.length > 0 && (
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-ink">Category Changes vs Last Month</h2>
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold">
              {[
                { id: "all", label: "All" },
                { id: "up", label: "Up" },
                { id: "down", label: "Down" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 transition ${
                    categoryFilter === tab.id
                      ? "bg-white text-ink shadow-sm"
                      : "text-slate-500"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {filteredCategories.map((c) => {
              const up = c.pct > 0;
              return (
                <Link
                  key={c.category}
                  to={`/statement?category=${encodeURIComponent(c.category)}`}
                  className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 transition hover:bg-slate-100/80"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        up ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"
                      }`}
                    >
                      {up ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {c.category}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">{c.message}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={`text-sm font-bold tabular-nums ${
                        up ? "text-rose-600" : "text-emerald-700"
                      }`}
                    >
                      {up ? "+" : ""}
                      {c.pct}%
                    </p>
                    <p className="text-[11px] tabular-nums text-slate-400">
                      {formatMoney(c.curr, hideAmounts)}
                    </p>
                  </div>
                </Link>
              );
            })}
            {filteredCategories.length === 0 && (
              <p className="py-4 text-center text-xs text-slate-400">
                No categories match this filter.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Top Merchants */}
      {insights?.topMerchants?.length > 0 && (
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-3.5 flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Top Merchants</h2>
            <Link to="/statement" className="text-xs font-semibold text-brand-700">
              Statement
            </Link>
          </div>
          <div className="space-y-3">
            {insights.topMerchants.map((m, i) => {
              const pct = Math.round((Number(m.amount || 0) / maxMerchant) * 100);
              return (
                <div key={`${m.name}-${i}`} className="space-y-1.5 rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">
                        {i + 1}
                      </span>
                      <span className="truncate text-sm font-medium text-slate-700">
                        {m.name}
                      </span>
                    </div>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
                      {formatMoney(m.amount, hideAmounts)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className="h-full rounded-full bg-brand-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {!hasAnyData && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center">
          <p className="text-sm font-semibold text-slate-700">No insights yet</p>
          <p className="mt-1 text-xs text-slate-400">
            Add more transactions to unlock forecasts, comparisons, and merchant trends.
          </p>
          <Link
            to="/transactions/add"
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-brand-700 px-4 py-2 text-xs font-semibold text-white"
          >
            Add Transaction
          </Link>
        </div>
      )}
    </div>
  );
}

function MetricTile({ label, value, valueClass = "text-ink" }) {
  return (
    <div className="min-w-0 rounded-xl bg-slate-50 p-3.5">
      <p className="truncate text-[11px] font-medium text-slate-500">{label}</p>
      <p className={`mt-1 truncate text-base font-bold tabular-nums sm:text-lg ${valueClass}`}>
        {value}
      </p>
    </div>
  );
}