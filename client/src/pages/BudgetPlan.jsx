import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, AlertTriangle, Copy } from "lucide-react";
import api from "../api";
import MonthPicker from "../components/MonthPicker";
import ScreenHeader from "../components/ScreenHeader";
import useCategories from "../hooks/useCategories";
import { money } from "../utils/format";

const TYPES = ["Income", "Expenses", "Savings"];
const key = (type, category) => `${type}|${category}`;

export default function BudgetPlan() {
  const now = new Date();
  const [cursor, setCursor] = useState({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  });
  const [tab, setTab] = useState("Expenses");
  const [values, setValues] = useState({});
  const saved = useRef({});
  const [msg, setMsg] = useState("");
  const [copying, setCopying] = useState(false);

  const { categories, loading: catsLoading } = useCategories();

  const load = useCallback(async () => {
    const { data } = await api.get("/budget", { params: cursor });
    const map = {};
    data.forEach((p) => (map[key(p.type, p.category)] = String(p.amount)));
    saved.current = { ...map };
    setValues(map);
  }, [cursor]);

  useEffect(() => {
    setMsg("");
    load();
  }, [load]);

  const total = (type) =>
    Object.entries(values)
      .filter(([k]) => k.startsWith(type + "|"))
      .reduce((s, [, v]) => s + (Number(v) || 0), 0);

  const income = total("Income");
  const expenses = total("Expenses");
  const savings = total("Savings");
  const allocated = expenses + savings;
  const toAllocate = income - allocated;
  const balanced = toAllocate === 0;
  const pct = income > 0 ? Math.min(Math.round((allocated / income) * 100), 100) : 0;

  async function commit(type, category) {
    const k = key(type, category);
    const amount = Number(values[k]) || 0;
    if (String(amount) === (saved.current[k] ?? "0")) return;
    try {
      await api.put("/budget", { ...cursor, type, category, amount });
      saved.current[k] = String(amount);
    } catch {
      setMsg("Could not save. Check your connection.");
    }
  }

  async function copyPrevious() {
    setCopying(true);
    setMsg("");
    try {
      const prev = new Date(cursor.year, cursor.month - 2, 1);
      const { data } = await api.post("/budget/copy", {
        fromYear: prev.getFullYear(),
        fromMonth: prev.getMonth() + 1,
        toYear: cursor.year,
        toMonth: cursor.month,
      });
      setMsg(data.copied ? "Copied from last month." : "No plan found for last month.");
      await load();
    } finally {
      setCopying(false);
    }
  }

  const list = categories[tab] || [];

  return (
    <div className="min-h-dvh space-y-4 bg-surface px-4 pb-24 pt-[calc(2.25rem+env(safe-area-inset-top)+64px)]">
      <ScreenHeader
        title="Budget Plan"
        subtitle="Give every shilling a purpose"
        rightSlot={null}
      />

      <MonthPicker cursor={cursor} onChange={setCursor} />

      {/* Canopy Allocation Summary */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 p-5 text-white shadow-[0_8px_24px_rgba(16,35,58,0.16)] ring-1 ring-white/10">
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border border-white/10" />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-white/70">Left to allocate</p>
            <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
              {money(toAllocate)}
            </p>
            <p className="mt-1 text-[11px] text-white/65">
              {balanced
                ? "Every shilling has a job."
                : toAllocate < 0
                ? "Planned amount exceeds income."
                : "Assign remaining income below."}
            </p>
          </div>
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              balanced
                ? "bg-emerald-300/15 text-emerald-200"
                : toAllocate < 0
                ? "bg-rose-300/15 text-rose-200"
                : "bg-amber-300/15 text-amber-200"
            }`}
          >
            {balanced ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
          </span>
        </div>

        <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              toAllocate < 0 ? "bg-rose-400" : "bg-emerald-300"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="relative mt-3.5 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-[11px]">
          <div>
            <p className="text-white/60">Income</p>
            <p className="mt-0.5 truncate font-semibold tabular-nums">{money(income)}</p>
          </div>
          <div>
            <p className="text-white/60">Expenses</p>
            <p className="mt-0.5 truncate font-semibold tabular-nums">{money(expenses)}</p>
          </div>
          <div>
            <p className="text-white/60">Savings</p>
            <p className="mt-0.5 truncate font-semibold tabular-nums">{money(savings)}</p>
          </div>
        </div>
      </section>

      {/* Segmented Type Tabs */}
      <div className="grid grid-cols-3 rounded-2xl bg-slate-100 p-1">
        {TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl py-2 text-xs font-semibold transition ${
              tab === t
                ? "bg-white text-brand-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Focused Category Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_8px_rgba(16,35,58,0.04)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {tab}
          </h2>
          <span className="text-xs font-bold tabular-nums text-brand-700">
            {money(total(tab))}
          </span>
        </div>

        {catsLoading ? (
          <div className="space-y-2.5 p-4">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-9 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="px-4 py-6 text-center">
            <p className="text-xs text-slate-400">
              No {tab.toLowerCase()} categories yet.
            </p>
            <Link
              to="/categories"
              className="mt-2 inline-block text-xs font-semibold text-brand-700 hover:underline"
            >
              Manage categories
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {list.map((c) => (
              <li key={c} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-700">
                  {c}
                </span>
                <div className="flex w-28 shrink-0 items-center gap-1 rounded-xl border border-slate-200/70 bg-slate-50/80 px-2.5 py-1.5 transition focus-within:border-brand-700 focus-within:bg-white">
                  <span className="text-[10px] font-medium text-slate-400">KES</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder="0"
                    value={values[key(tab, c)] ?? ""}
                    onChange={(e) =>
                      setValues((v) => ({ ...v, [key(tab, c)]: e.target.value }))
                    }
                    onBlur={() => commit(tab, c)}
                    className="w-full bg-transparent text-right text-xs font-semibold tabular-nums text-ink outline-none placeholder:text-slate-300"
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Subtle Copy Action */}
      <div className="space-y-1.5 pt-1">
        <button
          type="button"
          onClick={copyPrevious}
          disabled={copying}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white py-2.5 text-xs font-semibold text-brand-700 shadow-[0_2px_6px_rgba(16,35,58,0.04)] transition hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60"
        >
          <Copy size={14} />
          {copying ? "Copying…" : "Copy last month's plan"}
        </button>
        {msg && <p className="text-center text-[11px] font-medium text-slate-500">{msg}</p>}
      </div>
    </div>
  );
}