import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Landmark,
  Plus,
  ShieldCheck,
} from "lucide-react";
import {
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api";
import AccountSheet from "../components/AccountSheet";
import ScreenHeader from "../components/ScreenHeader";
import { money } from "../utils/format";
import { MONTH_NAMES } from "../utils/ui";

const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const COLORS = ["#0f6b4a", "#173b51", "#3b82f6", "#f59e0b", "#14b8a6", "#8b5cf6", "#64748b", "#cbd5e1"];

export default function Wealth() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("Asset");
  const [range, setRange] = useState("All");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => {
    api.get("/networth", { params: { year } }).then((r) => setData(r.data));
  }, [year]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) {
    return (
      <div className="min-h-dvh space-y-4 bg-surface px-4 pb-24 pt-[calc(2.25rem+env(safe-area-inset-top)+64px)]">
        <ScreenHeader title="Net Worth" subtitle="See how far you’ve come" rightSlot={null} />
        <div className="h-36 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  const hasData = data.latestMonth > 0;
  const defaultMonth = hasData ? data.latestMonth : new Date().getMonth() + 1;

  const chart = data.series
    .slice(range === "3M" ? -3 : range === "6M" ? -6 : 0)
    .map((p) => ({ name: SHORT[p.month - 1], value: p.netWorth }));

  const list = data.accounts.filter((a) => a.kind === tab);

  const openNew = () => {
    setEditing(null);
    setSheetOpen(true);
  };
  const openEdit = (a) => {
    setEditing(a);
    setSheetOpen(true);
  };

  return (
    <div className="min-h-dvh space-y-4 bg-surface px-4 pb-28 pt-[calc(2.25rem+env(safe-area-inset-top)+64px)]">
      <ScreenHeader
        title="Net Worth"
        subtitle="See how far you’ve come"
        rightSlot={
          <button
            type="button"
            onClick={openNew}
            aria-label="Add account"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white/90 transition hover:bg-white/10 active:scale-95"
          >
            <Plus size={18} />
          </button>
        }
      />

      {/* Year Selector */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-2 py-1.5 shadow-[0_2px_6px_rgba(16,35,58,0.04)]">
        <button
          type="button"
          onClick={() => setYear(year - 1)}
          aria-label="Previous year"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-brand-700 transition hover:bg-slate-50 active:scale-95"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-sm font-bold tabular-nums text-ink">{year}</span>
        <button
          type="button"
          onClick={() => setYear(year + 1)}
          aria-label="Next year"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-brand-700 transition hover:bg-slate-50 active:scale-95"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Canopy Hero Card */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 p-5 text-white shadow-[0_8px_24px_rgba(16,35,58,0.16)] ring-1 ring-white/10">
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border border-white/10" />

        <div className="relative flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-white/70">
            {hasData ? `Net worth · ${MONTH_NAMES[data.latestMonth - 1]} ${year}` : "Net worth"}
          </p>
          <Landmark size={16} className="text-emerald-200/90" />
        </div>

        <p className="relative mt-1.5 text-2xl font-bold tracking-tight tabular-nums">
          {money(data.netWorth)}
        </p>

        {hasData && data.latestMonth > 1 && (
          <span className="relative mt-2 inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-emerald-200">
            {data.change >= 0 ? "+" : "-"}
            {money(Math.abs(data.change))} ({data.changePct.toFixed(1)}%) vs last month
          </span>
        )}

        <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-emerald-300 transition-all duration-500"
            style={{ width: `${Math.min(Math.max(data.goalProgress, 0) * 100, 100)}%` }}
          />
        </div>

        <div className="relative mt-2.5 flex items-center justify-between text-[11px] text-white/75 tabular-nums">
          <span>
            {(data.goalProgress * 100).toFixed(1)}% of {money(data.goal)} goal
          </span>
          <span>{money(data.remaining)} to go</span>
        </div>
      </section>

      {!hasData ? (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
          <p className="text-xs text-slate-400">
            No balances for {year} yet. Tap + to add your first account.
          </p>
        </section>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            <Mini label="Assets" value={money(data.assets)} color="text-brand-700" />
            <Mini label="Liabilities" value={money(data.liabilities)} color="text-rose-600" />
            <Mini label="Debt-to-asset" value={`${(data.debtToAsset * 100).toFixed(1)}%`} />
          </div>

          {data.emergencyMonths !== null && (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-3.5 text-emerald-800">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <ShieldCheck size={18} />
              </span>
              <p className="text-xs leading-relaxed">
                Your cash covers <b className="tabular-nums">{data.emergencyMonths.toFixed(1)} months</b> of average expenses.
              </p>
            </div>
          )}

          {/* Trend */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-ink">Trend</h2>
              <div className="flex gap-1">
                {["3M", "6M", "All"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                      range === r
                        ? "bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chart} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis hide domain={["auto", "auto"]} />
                  <Tooltip formatter={(v) => money(v)} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#0f6b4a"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "#0f6b4a" }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Compact Side-by-Side Allocation */}
          {data.allocation.length > 0 && data.assets > 0 && (
            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
              <h2 className="mb-3 text-sm font-bold text-ink">Asset Allocation</h2>
              <div className="flex items-center gap-4">
                <div className="relative h-32 w-32 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.allocation}
                        dataKey="value"
                        innerRadius={40}
                        outerRadius={58}
                        paddingAngle={2}
                        stroke="none"
                      >
                        {data.allocation.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="min-w-0 flex-1 space-y-2">
                  {data.allocation.map((d, i) => (
                    <li key={d.name} className="flex items-center gap-2 text-xs">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: COLORS[i % COLORS.length] }}
                      />
                      <span className="flex-1 truncate text-slate-600">{d.name}</span>
                      <span className="shrink-0 font-semibold tabular-nums text-ink">
                        {Math.round((d.value / data.assets) * 100)}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </>
      )}

      {/* Accounts Section */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
        <div className="mb-3 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
          {[
            ["Asset", "Assets"],
            ["Liability", "Liabilities"],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-xl py-2 text-xs font-semibold transition ${
                tab === k
                  ? "bg-white text-brand-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">No accounts here yet.</p>
        ) : (
          <div className="space-y-2.5">
            {list.map((a) => {
              const good = a.kind === "Asset" ? a.change >= 0 : a.change <= 0;
              const Icon = a.kind === "Asset" ? Landmark : CreditCard;
              return (
                <button
                  key={a._id}
                  type="button"
                  onClick={() => openEdit(a)}
                  className="flex w-full items-center gap-3 rounded-2xl bg-slate-50/90 p-3.5 text-left transition hover:bg-slate-100/80"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      a.kind === "Asset"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    <Icon size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold text-ink">{a.name}</span>
                    <span className="block truncate text-[11px] text-slate-500">{a.category}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-xs font-bold tabular-nums text-ink">
                      {money(a.balance)}
                    </span>
                    {a.change !== 0 && (
                      <span
                        className={`text-[11px] font-semibold tabular-nums ${
                          good ? "text-emerald-600" : "text-rose-500"
                        }`}
                      >
                        {a.change > 0 ? "+" : "-"}
                        {money(Math.abs(a.change))}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Frame-locked Add FAB */}
      <div
        style={{
          position: "fixed",
          bottom: "6rem",
          left: "50%",
          width: "min(100vw, 430px)",
          transform: "translateX(-50%)",
          zIndex: 30,
          pointerEvents: "none",
        }}
        className="flex justify-end px-4"
      >
        <button
          type="button"
          onClick={openNew}
          aria-label="Add account"
          className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-[0_8px_20px_rgba(16,35,58,0.28)] transition active:scale-95"
        >
          <Plus size={22} />
        </button>
      </div>

      <AccountSheet
        open={sheetOpen}
        editing={editing}
        defaultKind={tab}
        year={year}
        defaultMonth={defaultMonth}
        onClose={() => setSheetOpen(false)}
        onSaved={load}
      />
    </div>
  );
}

function Mini({ label, value, color = "text-ink" }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-3 text-center shadow-[0_2px_6px_rgba(16,35,58,0.04)]">
      <p className="text-[10px] font-medium text-slate-400">{label}</p>
      <p className={`mt-1 truncate text-xs font-bold tabular-nums ${color}`}>{value}</p>
    </div>
  );
}