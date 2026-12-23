import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Calendar, ChevronDown, FileText, Tag } from "lucide-react";
import api from "../api";
import ScreenHeader from "../components/ScreenHeader";
import useCategories from "../hooks/useCategories";

const TYPES = [
  { key: "Income", label: "Income" },
  { key: "Expenses", label: "Expenses" },
  { key: "Savings", label: "Savings" },
];

function todayInputValue() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function AddTransaction() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const initialTypeParam = searchParams.get("type");
  const validInitialType = TYPES.some((t) => t.key === initialTypeParam)
    ? initialTypeParam
    : "Expenses";

  const { categories, loading: catsLoading } = useCategories();

  const [type, setType] = useState(validInitialType);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(todayInputValue);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    api
      .get(`/transactions/${id}`)
      .then((r) => {
        const tx = r.data;
        if (!tx) return;
        if (tx.type) setType(tx.type);
        if (tx.amount != null) setAmount(String(tx.amount));
        if (tx.category) setCategory(tx.category);
        if (tx.date) setDate(String(tx.date).slice(0, 10));
        if (tx.notes) setNotes(tx.notes);
      })
      .catch(() => {});
  }, [id]);

  const categoryOptions = useMemo(() => {
    const list = categories[type] || [];
    if (isEditing && category && !list.includes(category)) {
      return [category, ...list];
    }
    return list;
  }, [categories, type, category, isEditing]);

  // Keep selected category aligned with available options once loaded
  useEffect(() => {
    if (isEditing || catsLoading) return;
    const list = categories[type] || [];
    if (!list.includes(category)) {
      setCategory(list[0] || "");
    }
  }, [categories, type, category, isEditing, catsLoading]);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const nextList = categories[nextType] || [];
    if (!nextList.includes(category)) {
      setCategory(nextList[0] || "");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      setError("Enter a valid amount greater than 0.");
      return;
    }

    if (!category) {
      setError(`Add a ${type.toLowerCase()} category first.`);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        type,
        amount: numericAmount,
        category,
        date,
        notes: notes.trim(),
      };
      if (isEditing) {
        await api.put(`/transactions/${id}`, payload);
      } else {
        await api.post("/transactions", payload);
      }
      navigate(-1);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save transaction.");
    } finally {
      setSaving(false);
    }
  };

  const amountLabel =
    type === "Income"
      ? "Enter income amount"
      : type === "Savings"
      ? "Enter savings amount"
      : "Enter expense amount";

  return (
    <div className="min-h-dvh bg-surface pb-28 pt-[calc(2.25rem+env(safe-area-inset-top)+64px)]">
      <ScreenHeader
        title={isEditing ? "Edit Transaction" : "Add Transaction"}
        subtitle={type}
      />

      <form onSubmit={handleSubmit} className="mt-2 space-y-4 px-4">
        {/* Segmented Type Switcher */}
        <div
          role="tablist"
          aria-label="Transaction type"
          className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-200/80 bg-white p-1 shadow-[0_2px_8px_rgba(16,35,58,0.06)]"
        >
          {TYPES.map((t) => {
            const active = type === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTypeChange(t.key)}
                className={`rounded-2xl py-2.5 text-xs font-semibold transition ${
                  active
                    ? "bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Amount Hero Card */}
        <section className="rounded-2xl border border-slate-200/80 bg-white px-5 py-6 text-center shadow-[0_2px_8px_rgba(16,35,58,0.06)]">
          <p className="text-xs font-medium text-slate-500">{amountLabel}</p>

          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="text-sm font-semibold text-slate-500">KES</span>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              aria-label="Amount in KES"
              className="w-40 bg-transparent text-center text-4xl font-bold tabular-nums text-ink outline-none placeholder:text-slate-300"
            />
          </div>
        </section>

        {/* Stacked Metadata Card */}
        <section className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_8px_rgba(16,35,58,0.06)]">
          <label className="flex items-center gap-3.5 px-4 py-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
              <Tag size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="block text-[11px] font-medium text-slate-400">
                  Category
                </span>
                {!catsLoading && categoryOptions.length === 0 && (
                  <Link
                    to="/categories"
                    className="text-[11px] font-semibold text-brand-700 hover:underline"
                  >
                    Add category
                  </Link>
                )}
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={categoryOptions.length === 0}
                className="mt-0.5 w-full appearance-none bg-transparent text-sm font-semibold text-ink outline-none disabled:text-slate-400"
              >
                {categoryOptions.length === 0 ? (
                  <option value="">
                    {catsLoading
                      ? "Loading categories..."
                      : `No ${type.toLowerCase()} categories yet`}
                  </option>
                ) : (
                  categoryOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))
                )}
              </select>
            </div>
            <ChevronDown size={18} className="shrink-0 text-slate-400" />
          </label>

          <label className="flex items-center gap-3.5 px-4 py-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
              <Calendar size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-medium text-slate-400">
                Date
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-0.5 w-full bg-transparent text-sm font-semibold tabular-nums text-ink outline-none"
              />
            </div>
          </label>

          <label className="flex items-center gap-3.5 px-4 py-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
              <FileText size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-medium text-slate-400">
                Notes (optional)
              </span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Matatu to town"
                className="mt-0.5 w-full bg-transparent text-sm font-medium text-ink outline-none placeholder:text-slate-400"
              />
            </div>
          </label>
        </section>

        {error && (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3.5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(16,35,58,0.22)] transition hover:opacity-95 active:scale-[0.99] disabled:opacity-60"
        >
          {saving ? "Saving..." : isEditing ? "Update transaction" : "Save transaction"}
        </button>
      </form>
    </div>
  );
}