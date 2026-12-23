import { useCallback, useEffect, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import api from "../api";
import MonthPicker from "../components/MonthPicker";
import ScreenHeader from "../components/ScreenHeader";
import useCategories from "../hooks/useCategories";
import { categoryStyle } from "../utils/categories";
import { money } from "../utils/format";

const PILL = {
  Paid: "bg-emerald-50 text-emerald-700",
  Overdue: "bg-rose-50 text-rose-600",
  Upcoming: "bg-amber-50 text-amber-700",
  "Partly paid": "bg-amber-50 text-amber-700",
};
const DOT = {
  Paid: "bg-emerald-500",
  Overdue: "bg-rose-500",
  Upcoming: "bg-amber-400",
  "Partly paid": "bg-amber-400",
};
const FREQUENCIES = ["Monthly", "Weekly", "Yearly", "One-off"];

function worstStatus(list) {
  if (list.some((b) => b.status === "Overdue")) return "Overdue";
  if (list.some((b) => b.status !== "Paid")) return "Upcoming";
  return "Paid";
}

function dueText(b) {
  if (b.status === "Paid") return "Paid";
  if (b.status === "Overdue")
    return `${Math.abs(b.daysToDue)} day${Math.abs(b.daysToDue) === 1 ? "" : "s"} overdue`;
  if (b.daysToDue === 0) return "Due today";
  return `Due in ${b.daysToDue} day${b.daysToDue === 1 ? "" : "s"}`;
}

function toDateInput(raw) {
  if (!raw) return new Date().toISOString().slice(0, 10);
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export default function Bills() {
  const now = new Date();
  const [cursor, setCursor] = useState({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  });
  const [data, setData] = useState({ summary: {}, bills: [], others: [] });
  const [selectedDay, setSelectedDay] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const { categories } = useCategories();
  const expenseCategories = categories.Expenses.length ? categories.Expenses : ["Rent"];

  const [form, setForm] = useState({
    name: "",
    amount: "",
    category: "Rent",
    frequency: "Monthly",
    dueDate: new Date().toISOString().slice(0, 10),
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api.get("/bills/month", { params: cursor }).then((r) => setData(r.data));
  }, [cursor]);

  useEffect(() => {
    setSelectedDay(null);
    load();
  }, [load]);

  const { summary, bills, others } = data;

  const first = (new Date(cursor.year, cursor.month - 1, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(cursor.year, cursor.month, 0).getDate();
  const cells = [
    ...Array(first).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const isCurrentMonth =
    cursor.year === now.getFullYear() && cursor.month === now.getMonth() + 1;

  const shown = selectedDay ? bills.filter((b) => b.day === selectedDay) : bills;

  const openNew = () => {
    setError("");
    setEditing(null);
    setForm({
      name: "",
      amount: "",
      category: expenseCategories[0] || "Rent",
      frequency: "Monthly",
      dueDate: new Date().toISOString().slice(0, 10),
    });
    setSheetOpen(true);
  };

  const openEdit = (b) => {
    setError("");
    setEditing(b);
    setForm({
      name: b.name || "",
      amount: String(b.amount ?? ""),
      category: b.category || expenseCategories[0] || "Rent",
      frequency: b.frequency || "Monthly",
      dueDate: toDateInput(b.dueDate),
    });
    setSheetOpen(true);
  };

  const closeSheet = () => {
    setSheetOpen(false);
    setError("");
  };

  const save = async (e) => {
    e?.preventDefault();
    const amountNum = Number(form.amount);
    if (!form.name.trim() || Number.isNaN(amountNum) || amountNum <= 0) {
      setError("Enter a bill name and valid amount");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        amount: amountNum,
        category: form.category,
        frequency: form.frequency,
        dueDate: form.dueDate,
      };
      if (editing?._id) await api.put(`/bills/${editing._id}`, payload);
      else await api.post("/bills", payload);
      load();
      closeSheet();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save bill");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!editing?._id) return;
    if (!window.confirm("Delete this bill?")) return;
    try {
      await api.delete(`/bills/${editing._id}`);
      load();
      closeSheet();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete bill");
    }
  };

  async function markPaid(b) {
    const amountStr = window.prompt(
      `Mark "${b.name}" as paid for ${money(b.outstanding)}?`,
      String(b.outstanding)
    );
    if (amountStr === null) return;
    const paidAmount = Number(amountStr);
    if (Number.isNaN(paidAmount) || paidAmount <= 0) {
      window.alert("Enter a valid amount");
      return;
    }
    try {
      await api.post(`/bills/${b._id}/mark-paid`, { amount: paidAmount });
      load();
    } catch (err) {
      window.alert(err.response?.data?.message || "Could not mark as paid");
    }
  }

  return (
    <div className="min-h-dvh space-y-4 bg-surface px-4 pb-28 pt-[calc(2.25rem+env(safe-area-inset-top)+64px)]">
      <ScreenHeader
        title="Bills Calendar"
        subtitle="Keep the month running smoothly"
        rightSlot={null}
      />

      <MonthPicker cursor={cursor} onChange={setCursor} />

      {/* Canopy Summary */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 p-5 text-white shadow-[0_8px_24px_rgba(16,35,58,0.16)] ring-1 ring-white/10">
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border border-white/10" />
        <p className="relative text-xs font-medium text-white/70">Total due this month</p>
        <p className="relative mt-1.5 text-2xl font-bold tracking-tight tabular-nums">
          {money(summary.totalDue ?? 0)}
        </p>
        <div className="relative mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3.5">
          <BillStat label="Bills due" value={summary.count ?? 0} />
          <BillStat
            label="Paid"
            value={money(summary.paid ?? 0).replace("KES ", "")}
          />
          <BillStat label="Overdue" value={summary.overdue ?? 0} />
        </div>
      </section>

      {/* Calendar */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
        <div className="mb-2 grid grid-cols-7 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {cells.map((day, i) => {
            if (!day) return <span key={`e${i}`} />;
            const dayBills = bills.filter((b) => b.day === day);
            const isToday = isCurrentMonth && day === now.getDate();
            const selected = selectedDay === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => dayBills.length && setSelectedDay(selected ? null : day)}
                className={`mx-auto flex h-10 w-9 flex-col items-center justify-center rounded-xl text-xs transition ${
                  selected
                    ? "bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 font-bold text-white"
                    : isToday
                    ? "font-bold text-brand-700 ring-1 ring-brand-700/40"
                    : "font-medium text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="tabular-nums">{day}</span>
                {dayBills.length > 0 && (
                  <span
                    className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                      DOT[worstStatus(dayBills)]
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex justify-center gap-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          <Legend color="bg-rose-500" text="Overdue" />
          <Legend color="bg-amber-400" text="Upcoming" />
          <Legend color="bg-emerald-500" text="Paid" />
        </div>
      </section>

      {/* Recurring Bills List */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">
            {selectedDay ? `Due on day ${selectedDay}` : "Recurring Bills"}
          </h2>
          {selectedDay && (
            <button
              type="button"
              onClick={() => setSelectedDay(null)}
              className="text-xs font-semibold text-brand-700"
            >
              Show all
            </button>
          )}
        </div>

        {shown.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">
            {bills.length === 0
              ? "No bills yet. Tap + to add one."
              : "No bills on this day."}
          </p>
        ) : (
          <div className="space-y-2.5">
            {shown.map((b) => {
              const [Icon, tint] = categoryStyle(b.category, "Expenses");
              return (
                <div key={b._id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl bg-slate-50/90 p-3 text-left transition hover:bg-slate-100/80"
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tint}`}
                    >
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-bold text-ink">
                        {b.name}
                      </span>
                      <span className="block truncate text-[11px] text-slate-500">
                        {b.frequency} ·{" "}
                        {new Date(b.dueDate).toLocaleDateString("en-KE", {
                          day: "numeric",
                          month: "short",
                        })}{" "}
                        · {dueText(b)}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-xs font-bold tabular-nums text-ink">
                        {money(b.amount)}
                      </span>
                      <span
                        className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${PILL[b.status]}`}
                      >
                        {b.status}
                      </span>
                    </span>
                  </button>
                  {b.status !== "Paid" && (
                    <button
                      type="button"
                      onClick={() => markPaid(b)}
                      title="Mark as paid"
                      className="flex h-12 shrink-0 items-center gap-1 rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 px-3 text-[11px] font-semibold text-white transition active:scale-95"
                    >
                      <Check size={14} /> Paid
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {others.length > 0 && !selectedDay && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-slate-400">
            Not due this month
          </h3>
          <div className="divide-y divide-slate-100">
            {others.map((b) => (
              <button
                key={b._id}
                type="button"
                onClick={() => openEdit(b)}
                className="flex w-full items-center justify-between py-2.5 text-left text-xs transition hover:opacity-80"
              >
                <span className="font-medium text-slate-700">
                  {b.name}{" "}
                  <span className="text-[11px] text-slate-400">· {b.frequency}</span>
                </span>
                <span className="font-semibold tabular-nums text-slate-400">
                  {money(b.amount)}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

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
          aria-label="Add bill"
          className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-[0_8px_20px_rgba(16,35,58,0.28)] transition active:scale-95"
        >
          <Plus size={22} />
        </button>
      </div>

      {/* Minimal Bottom Sheet */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45"
          onClick={closeSheet}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-[430px] rounded-t-2xl bg-white px-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Handle Pill */}
            <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-slate-200" />

            <h2 className="mb-4 text-base font-bold text-ink">
              {editing ? "Edit Bill" : "Add Bill"}
            </h2>

            <form onSubmit={save} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Bill name
                </label>
                <input
                  type="text"
                  autoFocus
                  value={form.name}
                  onChange={(e) => {
                    setError("");
                    setForm((f) => ({ ...f, name: e.target.value }));
                  }}
                  placeholder="e.g. Rent, Wi-Fi, Electricity"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-700 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Amount (KES)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={form.amount}
                    onChange={(e) => {
                      setError("");
                      setForm((f) => ({ ...f, amount: e.target.value }));
                    }}
                    placeholder="0"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm font-semibold tabular-nums text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-700 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Due date
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-sm text-ink outline-none transition focus:border-brand-700 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-brand-700 focus:bg-white"
                >
                  {expenseCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Frequency
                </label>
                <div className="grid grid-cols-4 rounded-2xl bg-slate-100 p-1">
                  {FREQUENCIES.map((freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, frequency: freq }))}
                      className={`rounded-xl py-1.5 text-[11px] font-semibold transition ${
                        form.frequency === freq
                          ? "bg-white text-brand-700 shadow-sm"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      {freq}
                    </button>
                  ))}
                </div>
              </div>

              {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(16,35,58,0.18)] transition active:scale-[0.99] disabled:opacity-60"
              >
                {saving ? "Saving…" : editing ? "Update Bill" : "Save Bill"}
              </button>

              {editing?._id && (
                <button
                  type="button"
                  onClick={remove}
                  className="flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:opacity-80"
                >
                  <Trash2 size={14} /> Delete bill
                </button>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function BillStat({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[10px] font-medium text-white/60">{label}</p>
      <p className="mt-0.5 truncate text-xs font-bold tabular-nums">{value}</p>
    </div>
  );
}

function Legend({ color, text }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${color}`} /> {text}
    </span>
  );
}