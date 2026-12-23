import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import api from "../api";
import ScreenHeader from "../components/ScreenHeader";
import useCategories from "../hooks/useCategories";
import { categoryStyle } from "../utils/categories";
import { money } from "../utils/format";

const PILL = {
  "On track": "bg-emerald-50 text-emerald-700",
  Achieved: "bg-emerald-50 text-emerald-700",
  Behind: "bg-rose-50 text-rose-600",
  "No plan": "bg-slate-100 text-slate-500",
};

const monthYear = (d) =>
  new Date(d).toLocaleDateString("en-KE", { month: "short", year: "numeric" });

function toDateInput(raw) {
  if (!raw) return new Date().toISOString().slice(0, 10);
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export default function Goals() {
  const [data, setData] = useState({ summary: null, goals: [] });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const { categories } = useCategories();
  const savingsCategories = categories.Savings || [];

  const [form, setForm] = useState({
    name: "",
    target: "",
    linkedCategory: "",
    targetDate: new Date().toISOString().slice(0, 10),
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api.get("/goals").then((r) => setData(r.data));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const { summary: s, goals } = data;

  const openNew = () => {
    setError("");
    setEditing(null);
    setForm({
      name: "",
      target: "",
      linkedCategory: savingsCategories[0] || "",
      targetDate: new Date().toISOString().slice(0, 10),
    });
    setSheetOpen(true);
  };

  const openEdit = (g) => {
    setError("");
    setEditing(g);
    setForm({
      name: g.name || "",
      target: String(g.target ?? ""),
      linkedCategory: g.linkedCategory || savingsCategories[0] || "",
      targetDate: toDateInput(g.targetDate),
    });
    setSheetOpen(true);
  };

  const closeSheet = () => {
    setSheetOpen(false);
    setError("");
  };

  const save = async (e) => {
    e?.preventDefault();
    const targetNum = Number(form.target);
    if (!form.name.trim() || Number.isNaN(targetNum) || targetNum <= 0) {
      setError("Enter a goal name and valid target amount");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        target: targetNum,
        linkedCategory: form.linkedCategory,
        targetDate: form.targetDate,
      };
      if (editing?._id) await api.put(`/goals/${editing._id}`, payload);
      else await api.post("/goals", payload);
      load();
      closeSheet();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save goal");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!editing?._id) return;
    if (!window.confirm("Delete this goal?")) return;
    try {
      await api.delete(`/goals/${editing._id}`);
      load();
      closeSheet();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete goal");
    }
  };

  // Keep existing linkedCategory visible when editing even if hidden/deleted
  const categoryOptions =
    form.linkedCategory && !savingsCategories.includes(form.linkedCategory)
      ? [form.linkedCategory, ...savingsCategories]
      : savingsCategories;

  return (
    <div className="min-h-dvh space-y-4 bg-surface px-4 pb-28 pt-[calc(2.25rem+env(safe-area-inset-top)+64px)]">
      <ScreenHeader
        title="Savings Goals"
        subtitle="Little by little, it adds up"
        rightSlot={null}
      />

      {s && (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 p-5 text-white shadow-[0_8px_24px_rgba(16,35,58,0.16)] ring-1 ring-white/10">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border border-white/10" />
          <div className="relative flex items-baseline justify-between gap-2">
            <p className="text-xs font-medium text-white/70">Saved so far</p>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-emerald-200">
              {(s.progress * 100).toFixed(1)}%
            </span>
          </div>
          <p className="relative mt-1.5 text-2xl font-bold tracking-tight tabular-nums">
            {money(s.totalSaved)}
          </p>
          <p className="relative mt-0.5 text-[11px] text-white/65 tabular-nums">
            of {money(s.totalTarget)} target · {s.onTrack} of {s.goalCount} on track
          </p>

          <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-emerald-300 transition-all duration-500"
              style={{ width: `${Math.min(s.progress * 100, 100)}%` }}
            />
          </div>

          <div className="relative mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3.5 text-[11px]">
            <div>
              <p className="text-white/60">Planned / month</p>
              <p className="mt-0.5 font-semibold tabular-nums">
                {money(s.plannedPerMonth)}
              </p>
            </div>
            <div>
              <p className="text-white/60">Needed / month</p>
              <p className="mt-0.5 font-semibold tabular-nums">
                {money(s.neededPerMonth)}
              </p>
            </div>
          </div>
        </section>
      )}

      {goals.length === 0 ? (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
          <p className="text-sm font-bold text-ink">Start with a goal of your own</p>
          <p className="mt-1 text-xs text-slate-500">
            Give your next milestone a name and a target.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 px-4 py-2.5 text-xs font-semibold text-white"
          >
            Create a goal <ArrowRight size={14} />
          </button>
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Your Goals</h2>
            <Link to="/budget/plan" className="text-xs font-semibold text-brand-700">
              Budget plan
            </Link>
          </div>

          <div className="space-y-2.5">
            {goals.map((g) => {
              const [Icon, tint] = categoryStyle(g.linkedCategory, "Savings");
              return (
                <button
                  key={g._id}
                  type="button"
                  onClick={() => openEdit(g)}
                  className="w-full rounded-2xl bg-slate-50/90 p-3.5 text-left transition hover:bg-slate-100/80"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tint}`}
                    >
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-bold text-ink">
                        {g.name}
                      </span>
                      <span className="block truncate text-[11px] text-slate-500">
                        {g.linkedCategory || "No category"}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${PILL[g.status]}`}
                    >
                      {g.status}
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between text-xs tabular-nums">
                    <span className="font-bold text-ink">{money(g.totalSaved)}</span>
                    <span className="text-[11px] text-slate-400">{money(g.target)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className="h-full rounded-full bg-brand-700 transition-all duration-500"
                      style={{ width: `${Math.min(g.pct * 100, 100)}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      {(g.pct * 100).toFixed(1)}% · Target {monthYear(g.targetDate)}
                    </span>
                    <span>
                      {g.projected
                        ? `Est. ${monthYear(g.projected)}`
                        : "Set monthly plan"}
                    </span>
                  </div>

                  {g.status === "Behind" && (
                    <p className="mt-2 rounded-xl bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-600 tabular-nums">
                      Needs {money(g.neededPerMonth)}/mo (planned{" "}
                      {money(g.plannedPerMonth)})
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {goals.length > 0 && (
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
            aria-label="Add goal"
            className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-[0_8px_20px_rgba(16,35,58,0.28)] transition active:scale-95"
          >
            <Plus size={22} />
          </button>
        </div>
      )}

      {/* Minimal Bottom Sheet (matches Categories / Bills reference) */}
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
              {editing ? "Edit Goal" : "New Savings Goal"}
            </h2>

            <form onSubmit={save} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Goal name
                </label>
                <input
                  type="text"
                  autoFocus
                  value={form.name}
                  onChange={(e) => {
                    setError("");
                    setForm((f) => ({ ...f, name: e.target.value }));
                  }}
                  placeholder="e.g. Emergency fund, New laptop"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-700 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Target (KES)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={form.target}
                    onChange={(e) => {
                      setError("");
                      setForm((f) => ({ ...f, target: e.target.value }));
                    }}
                    placeholder="0"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm font-semibold tabular-nums text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-700 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Target date
                  </label>
                  <input
                    type="date"
                    value={form.targetDate}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, targetDate: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-sm text-ink outline-none transition focus:border-brand-700 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Linked category
                  </label>
                  {categoryOptions.length === 0 && (
                    <Link
                      to="/categories"
                      onClick={closeSheet}
                      className="text-[11px] font-semibold text-brand-700 hover:underline"
                    >
                      Add category
                    </Link>
                  )}
                </div>
                <select
                  value={form.linkedCategory}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, linkedCategory: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-brand-700 focus:bg-white"
                >
                  {categoryOptions.length === 0 ? (
                    <option value="">No savings categories yet</option>
                  ) : (
                    categoryOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))
                  )}
                </select>
              </div>

              {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(16,35,58,0.18)] transition active:scale-[0.99] disabled:opacity-60"
              >
                {saving ? "Saving…" : editing ? "Update Goal" : "Save Goal"}
              </button>

              {editing?._id && (
                <button
                  type="button"
                  onClick={remove}
                  className="flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:opacity-80"
                >
                  <Trash2 size={14} /> Delete goal
                </button>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}