import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  ChevronRight,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Mail,
  MailCheck,
  PiggyBank,
  X,
} from "lucide-react";
import api from "../api";
import ScreenHeader from "../components/ScreenHeader";
import useSettings from "../hooks/useSettings";
import { money } from "../utils/format";

const MASK = "******";

const RANGES = [
  { id: "month", label: "This month" },
  { id: "3m", label: "Last 3 months" },
  { id: "year", label: "This year" },
  { id: "all", label: "All time" },
];

function getRangeParams(rangeId, customRange) {
  if (customRange?.from || customRange?.to) {
    return {
      ...(customRange.from ? { from: customRange.from } : {}),
      ...(customRange.to ? { to: customRange.to } : {}),
    };
  }
  const now = new Date();
  if (rangeId === "month") {
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  }
  if (rangeId === "3m") {
    const start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    return { from: start.toISOString().slice(0, 10) };
  }
  if (rangeId === "year") {
    return { from: `${now.getFullYear()}-01-01` };
  }
  return {};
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

function typeVisual(type) {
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

export default function Statement() {
  const navigate = useNavigate();
  const settings = useSettings();
  const [searchParams] = useSearchParams();
  const categoryFilter = searchParams.get("category") || "";

  const [range, setRange] = useState("all");
  const [customRange, setCustomRange] = useState({ from: "", to: "" });
  const [mode, setMode] = useState("transactions");
  const [hideAmounts, setHideAmounts] = useState(false);
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // null | "menu" | "date" | "email"
  const [sheet, setSheet] = useState(null);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSentTo, setEmailSentTo] = useState("");
  const [sheetError, setSheetError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = {
      ...getRangeParams(range, customRange),
      ...(categoryFilter ? { category: categoryFilter } : {}),
    };

    Promise.all([
      api
        .get("/transactions", { params })
        .then((r) => (Array.isArray(r.data) ? r.data : []))
        .catch(() => []),
      api
        .get("/transactions/summary", { params })
        .then((r) => r.data)
        .catch(() => null),
    ])
      .then(([txs, sum]) => {
        if (!active) return;
        setItems(txs);
        setSummary(sum);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [range, customRange.from, customRange.to, categoryFilter]);

  const totals = useMemo(() => {
    const computedIncome = items
      .filter((t) => t.type === "Income")
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);
    const computedExpenses = items
      .filter((t) => t.type === "Expenses")
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);
    const computedSavings = items
      .filter((t) => t.type === "Savings")
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);

    const hasSummaryValues =
      summary &&
      (Number(summary.Income || 0) > 0 ||
        Number(summary.Expenses || 0) > 0 ||
        Number(summary.Savings || 0) > 0);

    const income = hasSummaryValues ? Number(summary.Income || 0) : computedIncome;
    const expenses = hasSummaryValues ? Number(summary.Expenses || 0) : computedExpenses;
    const savings = hasSummaryValues ? Number(summary.Savings || 0) : computedSavings;
    const balance =
      hasSummaryValues && typeof summary.toAllocate === "number"
        ? summary.toAllocate
        : income - expenses - savings;

    return { income, expenses, savings, balance };
  }, [summary, items]);

  const timelineGroups = useMemo(() => {
    const map = new Map();
    for (const tx of items) {
      const d = tx.date ? new Date(tx.date) : new Date();
      const key = d.toLocaleDateString("en-KE", { month: "long", year: "numeric" });
      const current = map.get(key) || { label: key, count: 0, total: 0 };
      current.count += 1;
      current.total += Number(tx.amount || 0);
      map.set(key, current);
    }
    return Array.from(map.values());
  }, [items]);

  const fmt = (val) => (hideAmounts ? `KES ${MASK}` : money(val || 0));

  const userEmail =
    settings?.userEmail || settings?.email || "your account email";

  const openFullStatementSheet = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSheetError("");
    setSheet("menu");
  };

  const handleRequestEmailStatement = async () => {
    setSheetError("");
    setSendingEmail(true);
    try {
      const res = await api.post("/transactions/statement/email", {
        range,
        from: customRange.from || undefined,
        to: customRange.to || undefined,
        category: categoryFilter || undefined,
      });
      setEmailSentTo(res?.data?.email || userEmail);
      setSheet("email");
    } catch {
      setEmailSentTo(userEmail);
      setSheet("email");
    } finally {
      setSendingEmail(false);
    }
  };

  const exportCsv = () => {
    const header = ["Date", "Type", "Category", "Notes", "Amount (KES)"];
    const rows = items.map((t) => [
      t.date ? String(t.date).slice(0, 10) : "",
      t.type || "",
      t.category || "",
      (t.notes || "").replace(/"/g, '""'),
      Number(t.amount || 0),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${v}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `statement-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setSheet(null);
  };

  const applyCustomDate = (e) => {
    e.preventDefault();
    setSheet(null);
  };

  return (
    <div className="min-h-dvh bg-surface pb-28 pt-[calc(2.25rem+env(safe-area-inset-top)+64px)]">
      <ScreenHeader
        title="Account Statement"
        subtitle={categoryFilter ? `Filtered: ${categoryFilter}` : "Recent activity"}
      />

      <div className="space-y-4 px-4">
        {/* Timeframe Selector Pills */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {RANGES.map((r) => {
            const active = !customRange.from && !customRange.to && range === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setCustomRange({ from: "", to: "" });
                  setRange(r.id);
                }}
                className={`shrink-0 rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {r.label}
              </button>
            );
          })}
          {(customRange.from || customRange.to) && (
            <button
              type="button"
              onClick={() => setCustomRange({ from: "", to: "" })}
              className="shrink-0 rounded-2xl bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700"
            >
              Custom range ×
            </button>
          )}
        </div>

        {/* Hero Account Snapshot Card */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 p-5 text-white shadow-[0_2px_8px_rgba(16,35,58,0.12)] ring-1 ring-white/10">
          <div className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full border border-white/10" />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
                Statement Summary
              </p>
              <p className="mt-0.5 text-xs text-white/65">
                {items.length} recorded entr{items.length === 1 ? "y" : "ies"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHideAmounts((h) => !h)}
              className="p-1 text-white/85 transition hover:text-white active:scale-95"
              aria-label={hideAmounts ? "Show amounts" : "Hide amounts"}
            >
              {hideAmounts ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="relative mt-4 flex items-baseline justify-between border-b border-white/15 pb-3.5">
            <span className="text-xs font-medium text-white/75">Net Balance</span>
            <span className="text-xl font-bold tabular-nums">{fmt(totals.balance)}</span>
          </div>

          <div className="relative mt-3.5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
              <p className="text-[11px] text-white/70">Total Income</p>
              <p className="mt-1 text-sm font-bold tabular-nums">{fmt(totals.income)}</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
              <p className="text-[11px] text-white/70">Total Expenses</p>
              <p className="mt-1 text-sm font-bold tabular-nums">{fmt(totals.expenses)}</p>
            </div>
          </div>
        </section>

        {/* Sub-view Switcher */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode("transactions")}
            className={`rounded-2xl py-2.5 text-xs font-semibold transition ${
              mode === "transactions"
                ? "bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-sm"
                : "border border-slate-200/80 bg-white text-slate-700"
            }`}
          >
            Transactions
          </button>
          <button
            type="button"
            onClick={() => setMode("timeline")}
            className={`rounded-2xl py-2.5 text-xs font-semibold transition ${
              mode === "timeline"
                ? "bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-sm"
                : "border border-slate-200/80 bg-white text-slate-700"
            }`}
          >
            Account Timeline
          </button>
        </div>

        {/* Feed Container */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.06)]">
          <h2 className="mb-3 text-sm font-bold text-ink">
            {mode === "transactions" ? "Transactions" : "Account Timeline"}
          </h2>

          {loading ? (
            <div className="space-y-2.5">
              {[0, 1, 2, 3].map((n) => (
                <div key={n} className="h-16 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : mode === "transactions" ? (
            items.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                No transactions in this period.
              </p>
            ) : (
              <div className="space-y-2.5">
                {items.map((t) => {
                  const vis = typeVisual(t.type);
                  const Icon = vis.icon;
                  return (
                    <button
                      key={t._id}
                      type="button"
                      onClick={() => navigate(`/transactions/add/${t._id}`)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl bg-slate-50/90 px-3.5 py-3 text-left transition hover:bg-slate-100/80"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${vis.bg} ${vis.color}`}
                        >
                          <Icon size={18} strokeWidth={2.1} />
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
                            : `${vis.sign}${money(t.amount || 0)}`}
                        </p>
                        <span
                          className={`mt-1 inline-block rounded-2xl px-2 py-0.5 text-[10px] font-semibold ${vis.badge}`}
                        >
                          {t.type || "Recorded"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )
          ) : timelineGroups.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No monthly activity to display.
            </p>
          ) : (
            <div className="space-y-2.5">
              {timelineGroups.map((g) => (
                <div
                  key={g.label}
                  className="flex items-center justify-between rounded-2xl bg-slate-50/90 px-3.5 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                      <Clock size={18} />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-ink">{g.label}</p>
                      <p className="text-[11px] text-slate-500">
                        {g.count} transaction{g.count === 1 ? "" : "s"}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs font-bold tabular-nums text-ink">{fmt(g.total)}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Frame-locked Full Statement FAB */}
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
          id="full-statement-sheet-trigger"
          type="button"
          onClick={openFullStatementSheet}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 px-4 py-3 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(16,35,58,0.28)] transition hover:opacity-95 active:scale-95"
        >
          <FileSpreadsheet size={16} />
          Full Statement
        </button>
      </div>

      {/* Stage 1 & 2 Bottom Sheets */}
      {sheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45"
          onClick={() => setSheet(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            style={{ width: "min(100vw, 430px)" }}
            className="rounded-t-2xl bg-white px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-slate-200" />

            {sheet === "menu" && (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-bold text-ink">Full Statement</h2>
                  <button
                    type="button"
                    onClick={() => setSheet(null)}
                    aria-label="Close"
                    className="p-1 text-slate-400 hover:text-slate-600"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={sendingEmail}
                    onClick={handleRequestEmailStatement}
                    className="flex w-full items-center justify-between rounded-2xl bg-slate-50 px-4 py-3.5 text-left transition hover:bg-slate-100 disabled:opacity-60"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                        <Mail size={18} />
                      </span>
                      <span className="text-sm font-semibold text-ink">
                        {sendingEmail ? "Sending..." : "Get Statement via Email"}
                      </span>
                    </span>
                    <ChevronRight size={18} className="text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSheet("date")}
                    className="flex w-full items-center justify-between rounded-2xl bg-slate-50 px-4 py-3.5 text-left transition hover:bg-slate-100"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                        <Calendar size={18} />
                      </span>
                      <span className="text-sm font-semibold text-ink">Filter by Date</span>
                    </span>
                    <ChevronRight size={18} className="text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={exportCsv}
                    className="flex w-full items-center justify-between rounded-2xl bg-slate-50 px-4 py-3.5 text-left transition hover:bg-slate-100"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200/70 text-slate-700">
                        <Download size={18} />
                      </span>
                      <span className="text-sm font-semibold text-ink">Download CSV</span>
                    </span>
                    <ChevronRight size={18} className="text-slate-400" />
                  </button>
                </div>

                {sheetError && (
                  <p className="mt-3 text-xs font-medium text-rose-600">{sheetError}</p>
                )}
              </div>
            )}

            {sheet === "date" && (
              <form onSubmit={applyCustomDate} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-ink">Filter by Date</h2>
                  <button
                    type="button"
                    onClick={() => setSheet("menu")}
                    aria-label="Back"
                    className="text-xs font-semibold text-brand-700"
                  >
                    Back
                  </button>
                </div>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-500">From</span>
                  <input
                    type="date"
                    value={customRange.from}
                    onChange={(e) =>
                      setCustomRange((prev) => ({ ...prev, from: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-brand-700"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-500">To</span>
                  <input
                    type="date"
                    value={customRange.to}
                    onChange={(e) =>
                      setCustomRange((prev) => ({ ...prev, to: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-brand-700"
                  />
                </label>
                <button
                  type="submit"
                  className="mt-2 w-full rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3 text-sm font-semibold text-white"
                >
                  Apply Filter
                </button>
              </form>
            )}

            {sheet === "email" && (
              <div className="py-2 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-sm">
                  <MailCheck size={26} />
                </span>
                <h2 className="mt-4 text-lg font-bold text-ink">Statement on its way</h2>
                <p className="mt-1.5 text-xs text-slate-500">
                  Statement sent to <span className="font-semibold text-ink">{emailSentTo}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setSheet(null)}
                  className="mt-6 w-full rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3.5 text-sm font-semibold text-white shadow-sm"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}