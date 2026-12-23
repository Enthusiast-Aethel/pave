import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { SlidersHorizontal } from "lucide-react";
import api from "../api";
import MonthPicker from "../components/MonthPicker";
import ScreenHeader from "../components/ScreenHeader";
import { categoryStyle } from "../utils/categories";
import { money } from "../utils/format";

const TYPES = ["Income", "Expenses", "Savings"];
const COLORS = ["#0f6b4a", "#173b51", "#3b82f6", "#f59e0b", "#14b8a6", "#cbd5e1"];

function monthLabel({ year, month }) {
  return new Date(year, month - 1, 1).toLocaleString("en-KE", {
    month: "long",
    year: "numeric",
  });
}

export default function Budget() {
  const now = new Date();
  const [cursor, setCursor] = useState({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  });
  const [type, setType] = useState("Expenses");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get("/budget/overview", { params: cursor })
      .then((r) => {
        if (active) setData(r.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [cursor]);

  const section = data?.[type] || { rows: [], budget: 0, tracked: 0 };

  const rows = useMemo(
    () =>
      section.rows
        .filter((r) => r.budget > 0 || r.tracked > 0)
        .sort((a, b) => b.tracked - a.tracked || b.budget - a.budget),
    [section]
  );

  const donut = useMemo(() => {
    const withValue = rows.filter((r) => r.tracked > 0);
    const top = withValue.slice(0, 5).map((r) => ({ name: r.category, value: r.tracked }));
    const otherTotal = withValue.slice(5).reduce((s, r) => s + r.tracked, 0);
    if (otherTotal > 0) top.push({ name: "Other", value: otherTotal });
    return top;
  }, [rows]);

  const pct =
    section.budget > 0 ? Math.round((section.tracked / section.budget) * 100) : 0;
  const remaining = section.budget - section.tracked;
  const verb =
    type === "Income" ? "received" : type === "Savings" ? "saved" : "spent";

  return (
    <div className="min-h-dvh space-y-4 bg-surface px-4 pb-24 pt-[calc(2.25rem+env(safe-area-inset-top)+64px)]">
      <ScreenHeader
        title="Budget"
        subtitle={monthLabel(cursor)}
        rightSlot={
          <Link
            to="/budget/plan"
            aria-label="Edit budget plan"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white/90 transition hover:bg-white/10 active:scale-95"
          >
            <SlidersHorizontal size={18} />
          </Link>
        }
      />

      <MonthPicker cursor={cursor} onChange={setCursor} />

      {/* Canopy Summary Card */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 p-5 text-white shadow-[0_8px_24px_rgba(16,35,58,0.16)] ring-1 ring-white/10">
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border border-white/10" />
        <div className="relative flex items-baseline justify-between gap-2">
          <p className="text-xs font-medium text-white/70">
            Monthly {type.toLowerCase()} budget
          </p>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-emerald-200">
            {pct}%
          </span>
        </div>

        <p className="relative mt-1.5 text-2xl font-bold tracking-tight tabular-nums">
          {money(section.budget)}
        </p>

        <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              remaining < 0 && type === "Expenses"
                ? "bg-rose-400"
                : "bg-emerald-300"
            }`}
            style={{ width: `${Math.min(Math.max(pct, 0), 100)}%` }}
          />
        </div>

        <div className="relative mt-2.5 flex items-center justify-between text-[11px] text-white/75 tabular-nums">
          <span>
            {money(section.tracked)} {verb}
          </span>
          <span>
            {remaining >= 0
              ? `${money(remaining)} left`
              : `${money(-remaining)} over`}
          </span>
        </div>
      </section>

      {/* Type Tabs */}
      <div className="grid grid-cols-3 rounded-2xl bg-slate-100 p-1">
        {TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`rounded-xl py-2 text-xs font-semibold transition ${
              type === t
                ? "bg-white text-brand-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Compact Breakdown Card (Side-by-side Donut + Legend) */}
      {!loading && donut.length > 0 && section.tracked > 0 && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
          <h2 className="mb-3 text-sm font-bold text-ink">{type} Breakdown</h2>
          <div className="flex items-center gap-4">
            <div className="relative h-36 w-36 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donut}
                    dataKey="value"
                    innerRadius={44}
                    outerRadius={64}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {donut.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] font-bold tabular-nums text-ink">
                  {pct}%
                </span>
                <span className="text-[10px] text-slate-400">{verb}</span>
              </div>
            </div>

            <ul className="min-w-0 flex-1 space-y-2">
              {donut.map((d, i) => (
                <li key={d.name} className="flex items-center gap-2 text-xs">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: COLORS[i % COLORS.length] }}
                  />
                  <span className="flex-1 truncate text-slate-600">{d.name}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-ink">
                    {Math.round((d.value / section.tracked) * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Categories List */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">Categories</h2>
          <Link to="/budget/plan" className="text-xs font-semibold text-brand-700">
            Edit plan
          </Link>
        </div>

        {loading ? (
          <div className="space-y-2.5">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-16 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-xs text-slate-400">
              Nothing planned or tracked for this month yet.
            </p>
            <Link
              to="/budget/plan"
              className="mt-3 inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Set up plan
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {rows.map((r) => (
              <CategoryRow key={r.category} r={r} type={type} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function CategoryRow({ r, type }) {
  const [Icon, tint] = categoryStyle(r.category, type);
  const pct = r.budget > 0 ? Math.round((r.tracked / r.budget) * 100) : null;
  const diff = r.budget - r.tracked;
  const over = diff < 0;
  const isWarning = over && type === "Expenses";

  return (
    <div className="rounded-2xl bg-slate-50/90 p-3">
      <div className="flex items-center gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tint}`}
        >
          <Icon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-ink">{r.category}</p>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
            {money(r.tracked)} / {money(r.budget)}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs font-bold tabular-nums text-ink">
            {pct === null ? "—" : `${pct}%`}
          </p>
          <span
            className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
              isWarning
                ? "bg-rose-50 text-rose-600"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {over ? `Over ${money(-diff)}` : `Left ${money(diff)}`}
          </span>
        </div>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-200/70">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isWarning ? "bg-rose-500" : "bg-brand-700"
          }`}
          style={{ width: `${Math.min(pct ?? (r.tracked > 0 ? 100 : 0), 100)}%` }}
        />
      </div>
    </div>
  );
}