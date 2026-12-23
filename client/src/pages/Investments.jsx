import { useEffect, useState } from "react";
import { Plus, Trash2, TrendingUp, Landmark, Building, Banknote } from "lucide-react";
import api from "../api";
import Sheet from "../components/Sheet";
import ScreenHeader from "../components/ScreenHeader";
import { money } from "../utils/format";
import { inputCls, labelCls } from "../utils/ui";

const TYPES = ["MMF", "Stocks", "SACCO", "Bonds", "Other"];
const ICONS = {
  MMF: TrendingUp,
  Stocks: Landmark,
  SACCO: Building,
  Bonds: Banknote,
  Other: TrendingUp,
};

export default function Investments() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    type: "MMF",
    institution: "",
    units: "",
    currentPrice: "",
    initialValue: "",
    currentValue: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data } = await api.get("/investments");
    setItems(data.items);
    setSummary(data.summary);
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setError("");
    setEditing(null);
    setForm({
      name: "",
      type: "MMF",
      institution: "",
      units: "",
      currentPrice: "",
      initialValue: "",
      currentValue: "",
    });
    setSheetOpen(true);
  };

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.name.trim() || Number(form.currentValue) <= 0) {
      setError("Enter name and current value");
      return;
    }
    setSaving(true);
    try {
      const body = {
        name: form.name,
        type: form.type,
        institution: form.institution,
        units: Number(form.units) || 0,
        currentPrice: Number(form.currentPrice) || 0,
        initialValue: Number(form.initialValue) || 0,
        currentValue: Number(form.currentValue),
      };
      if (editing) await api.put(`/investments/${editing._id}`, body);
      else await api.post("/investments", body);
      load();
      setSheetOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!editing?._id) return;
    if (!window.confirm("Delete this investment?")) return;
    await api.delete(`/investments/${editing._id}`);
    load();
    setSheetOpen(false);
  };

  const updateValue = async (item) => {
    const newVal = window.prompt(
      `Update value for ${item.name} (current: ${money(item.currentValue)}):`,
      String(item.currentValue)
    );
    if (!newVal) return;
    await api.put(`/investments/${item._id}`, { currentValue: Number(newVal) });
    load();
  };

  return (
    <div className="min-h-dvh space-y-4 bg-surface px-4 pb-24 pt-[calc(2.25rem+env(safe-area-inset-top)+64px)]">
      <ScreenHeader
        title="Investments"
        subtitle="Track your portfolio"
        rightSlot={
          <button
            type="button"
            onClick={openNew}
            aria-label="Add investment"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white/90 transition hover:bg-white/10 active:scale-95"
          >
            <Plus size={18} />
          </button>
        }
      />

      {summary && (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 p-5 text-white shadow-[0_8px_24px_rgba(16,35,58,0.16)] ring-1 ring-white/10">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border border-white/10" />
          <p className="relative text-xs font-medium text-white/70">Portfolio value</p>
          <p className="relative mt-1.5 text-2xl font-bold tracking-tight tabular-nums">
            {money(summary.totalCurrent)}
          </p>
          <div className="relative mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3.5 text-[11px]">
            <div>
              <p className="text-white/60">Invested</p>
              <p className="mt-0.5 font-semibold tabular-nums">
                {money(summary.totalInvested)}
              </p>
            </div>
            <div>
              <p className="text-white/60">Total gain</p>
              <p
                className={`mt-0.5 font-semibold tabular-nums ${
                  summary.totalGain >= 0 ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                {summary.totalGain >= 0 ? "+" : ""}
                {money(summary.totalGain)} ({summary.gainPct.toFixed(1)}%)
              </p>
            </div>
          </div>
        </section>
      )}

      {items.length === 0 ? (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
          <p className="text-sm font-bold text-ink">Start tracking your investments</p>
          <p className="mt-1 text-xs text-slate-500">
            Add MMF, stocks, SACCO shares and more.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 px-4 py-2.5 text-xs font-semibold text-white"
          >
            Add investment <Plus size={14} />
          </button>
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(16,35,58,0.05)]">
          <h2 className="mb-3 text-sm font-bold text-ink">Holdings</h2>
          <div className="space-y-2.5">
            {items.map((item) => {
              const Icon = ICONS[item.type] || TrendingUp;
              const gain = item.currentValue - (item.initialValue || 0);
              const gainPct = item.initialValue
                ? ((gain / item.initialValue) * 100).toFixed(1)
                : "0";
              const iconTone =
                item.type === "Stocks"
                  ? "bg-blue-50 text-blue-600"
                  : item.type === "SACCO"
                  ? "bg-purple-50 text-purple-600"
                  : "bg-emerald-50 text-emerald-700";

              return (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => updateValue(item)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl bg-slate-50/90 p-3.5 text-left transition hover:bg-slate-100/80"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconTone}`}
                    >
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-bold text-ink">
                          {item.name}
                        </span>
                        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200/70">
                          {item.type}
                        </span>
                      </p>
                      {item.institution && (
                        <p className="truncate text-[11px] text-slate-500">
                          {item.institution}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-bold tabular-nums text-ink">
                      {money(item.currentValue)}
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] font-semibold tabular-nums ${
                        gain >= 0 ? "text-emerald-600" : "text-rose-500"
                      }`}
                    >
                      {gain >= 0 ? "+" : ""}
                      {money(gain)} ({gainPct}%)
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <Sheet
        open={sheetOpen}
        title={editing ? "Edit Investment" : "Add Investment"}
        onClose={() => setSheetOpen(false)}
      >
        <label className={labelCls}>Name</label>
        <input
          className={inputCls}
          placeholder="e.g. Sanlam MMF"
          value={form.name}
          onChange={(e) => setF("name", e.target.value)}
        />

        <label className={labelCls}>Type</label>
        <select
          className={inputCls}
          value={form.type}
          onChange={(e) => setF("type", e.target.value)}
        >
          {TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>

        <label className={labelCls}>Institution (optional)</label>
        <input
          className={inputCls}
          placeholder="e.g. Sanlam, ICEA, Safaricom SACCO"
          value={form.institution}
          onChange={(e) => setF("institution", e.target.value)}
        />

        <label className={labelCls}>Units / Shares</label>
        <input
          className={inputCls}
          type="number"
          inputMode="decimal"
          placeholder="0"
          value={form.units}
          onChange={(e) => setF("units", e.target.value)}
        />

        <label className={labelCls}>Price per unit</label>
        <input
          className={inputCls}
          type="number"
          inputMode="decimal"
          placeholder="0"
          value={form.currentPrice}
          onChange={(e) => setF("currentPrice", e.target.value)}
        />

        <label className={labelCls}>Initial invested (KES)</label>
        <input
          className={inputCls}
          type="number"
          inputMode="decimal"
          placeholder="0"
          value={form.initialValue}
          onChange={(e) => setF("initialValue", e.target.value)}
        />

        <label className={labelCls}>Current value (KES)</label>
        <input
          className={inputCls}
          type="number"
          inputMode="decimal"
          placeholder="0"
          value={form.currentValue}
          onChange={(e) => setF("currentValue", e.target.value)}
        />

        {error && <p className="mb-3 text-xs font-medium text-rose-600">{error}</p>}

        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="w-full rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save Investment"}
        </button>

        {editing && (
          <button
            type="button"
            onClick={remove}
            className="mt-3 flex w-full items-center justify-center gap-2 py-2.5 text-xs font-semibold text-rose-600"
          >
            <Trash2 size={15} /> Delete
          </button>
        )}
      </Sheet>
    </div>
  );
}