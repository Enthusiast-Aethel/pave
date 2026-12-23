import { useEffect, useState } from "react";
import {
  Plus, Eye, EyeOff, Trash2, Edit2, ChevronRight, ArrowDownLeft, ArrowUpRight,
  Home, Zap, Droplets, Flame, Wifi, Bus, ShoppingBasket, HeartPulse,
  HeartHandshake, Wallet, Receipt, Sparkles, Repeat, Shapes, Landmark,
  PiggyBank, TrendingUp, Banknote, Briefcase, CreditCard,
} from "lucide-react";
import api from "../api";
import ScreenHeader from "../components/ScreenHeader";

const ICON_MAP = {
  Home, Zap, Droplets, Flame, Wifi, Bus, ShoppingBasket, HeartPulse,
  HeartHandshake, Wallet, Receipt, Sparkles, Repeat, Shapes, Landmark,
  PiggyBank, TrendingUp, Banknote, Briefcase, CreditCard,
};

const BUILT_IN_BY_TYPE = {
  Income: new Set(["salary"]),
  Expenses: new Set(["rent"]),
  Savings: new Set(),
};

const TYPE_OPTIONS = [
  {
    type: "Income",
    label: "Income category",
    icon: ArrowDownLeft,
    iconBg: "bg-emerald-50 text-emerald-700",
  },
  {
    type: "Expenses",
    label: "Expense category",
    icon: ArrowUpRight,
    iconBg: "bg-amber-50 text-amber-700",
  },
  {
    type: "Savings",
    label: "Savings category",
    icon: PiggyBank,
    iconBg: "bg-sky-50 text-sky-700",
  },
];

function isBuiltInCategory(cat, type) {
  const name = (cat?.name || "").trim().toLowerCase();
  return BUILT_IN_BY_TYPE[type]?.has(name) ?? false;
}

function getIcon(name) {
  return ICON_MAP[name] || Shapes;
}

export default function Categories() {
  const [categories, setCategories] = useState({
    Income: [],
    Expenses: [],
    Savings: [],
  });
  // null | "choose" | "form" | "confirm-delete"
  const [sheet, setSheet] = useState(null);
  const [editing, setEditing] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [form, setForm] = useState({ name: "", type: "Expenses" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    const { data } = await api.get("/categories");
    setCategories((prev) => {
      const next = {
        Income: data?.Income || [],
        Expenses: data?.Expenses || [],
        Savings: data?.Savings || [],
      };
      // Preserve any custom category that was just hidden if the API omits hidden rows
      for (const type of ["Income", "Expenses", "Savings"]) {
        const prevHidden = (prev[type] || []).filter(
          (c) => c._id && c.hidden && !next[type].some((n) => n._id === c._id)
        );
        if (prevHidden.length) {
          next[type] = [...next[type], ...prevHidden];
        }
      }
      return next;
    });
  };

  useEffect(() => {
    load();
  }, []);

  const openChooseSheet = () => {
    setError("");
    setEditing(null);
    setForm({ name: "", type: "Expenses" });
    setSheet("choose");
  };

  const pickType = (type) => {
    setError("");
    setForm((f) => ({ ...f, type }));
    setSheet("form");
  };

  const openEdit = (cat, type) => {
    setError("");
    setEditing(cat);
    setForm({ name: cat.name, type: cat.type || type });
    setSheet("form");
  };

  const askDelete = (cat, type) => {
    if (!cat?._id) return;
    setError("");
    setPendingDelete({ id: cat._id, name: cat.name, type });
    setSheet("confirm-delete");
  };

  const closeSheet = () => {
    setSheet(null);
    setPendingDelete(null);
    setError("");
  };

  const toggleHidden = async (cat, type) => {
    if (!cat?._id) return;
    const nextHidden = !cat.hidden;
    setCategories((prev) => ({
      ...prev,
      [type]: (prev[type] || []).map((c) =>
        c._id === cat._id ? { ...c, hidden: nextHidden } : c
      ),
    }));
    try {
      await api.put(`/categories/${cat._id}`, { hidden: nextHidden });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update");
      await load();
    }
  };

  const save = async (e) => {
    e?.preventDefault();
    if (!form.name.trim()) {
      setError("Enter category name");
      return;
    }
    setSaving(true);
    try {
      if (editing?._id) await api.put(`/categories/${editing._id}`, form);
      else await api.post("/categories", form);
      await load();
      closeSheet();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const confirmRemove = async () => {
    const targetId = pendingDelete?.id || editing?._id;
    if (!targetId) return;
    setDeleting(true);
    try {
      await api.delete(`/categories/${targetId}`);
      setCategories((prev) => ({
        Income: (prev.Income || []).filter((c) => c._id !== targetId),
        Expenses: (prev.Expenses || []).filter((c) => c._id !== targetId),
        Savings: (prev.Savings || []).filter((c) => c._id !== targetId),
      }));
      closeSheet();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-dvh space-y-4 bg-surface px-4 pb-24 pt-[calc(2.25rem+env(safe-area-inset-top)+64px)]">
      <ScreenHeader
        title="Categories"
        subtitle="Customize your categories"
        rightSlot={null}
      />

      <button
        type="button"
        onClick={openChooseSheet}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(16,35,58,0.16)] transition active:scale-[0.99]"
      >
        <Plus size={18} />
        Add Category
      </button>

      {["Income", "Expenses", "Savings"].map((type) => {
        const list = (categories[type] || []).filter((cat) => {
          if (cat.isCustom) return true;
          return isBuiltInCategory(cat, type);
        });

        return (
          <section
            key={type}
            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_8px_rgba(16,35,58,0.04)]"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {type}
              </h2>
              <span className="text-[11px] font-medium text-slate-400">
                {list.length}
              </span>
            </div>

            {list.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {list.map((cat) => {
                  const Icon = getIcon(cat.icon);
                  const builtIn = !cat.isCustom && isBuiltInCategory(cat, type);

                  return (
                    <li
                      key={cat._id || `${type}-${cat.name}`}
                      className={`flex items-center justify-between gap-3 px-4 py-2.5 ${
                        cat.hidden ? "opacity-50" : ""
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-700">
                          <Icon size={17} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink">
                            {cat.name}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {builtIn ? "Built-in" : cat.hidden ? "Hidden" : "Custom"}
                          </p>
                        </div>
                      </div>

                      {cat._id && (
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleHidden(cat, type)}
                            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                            aria-label={cat.hidden ? "Show" : "Hide"}
                          >
                            {cat.hidden ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                          {!builtIn && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEdit(cat, type)}
                                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                aria-label="Edit"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => askDelete(cat, type)}
                                className="rounded-xl p-2 text-rose-400 transition hover:bg-rose-50 hover:text-rose-600"
                                aria-label="Delete"
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-4 py-5 text-center text-xs text-slate-400">
                No {type.toLowerCase()} categories yet.
              </p>
            )}
          </section>
        );
      })}

      {sheet && (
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
            <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-slate-200" />

            {sheet === "choose" && (
              <div>
                <h2 className="mb-3 text-base font-bold text-ink">
                  Add Category
                </h2>
                <div className="space-y-1">
                  {TYPE_OPTIONS.map(({ type, label, icon: Icon, iconBg }) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => pickType(type)}
                      className="flex w-full items-center justify-between rounded-2xl px-1 py-3 text-left transition hover:bg-slate-50 active:scale-[0.99]"
                    >
                      <span className="flex items-center gap-3.5">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg}`}
                        >
                          <Icon size={18} strokeWidth={2} />
                        </span>
                        <span className="text-sm font-semibold text-ink">
                          {label}
                        </span>
                      </span>
                      <ChevronRight size={18} className="text-slate-400" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sheet === "form" && (
              <form onSubmit={save} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-ink">
                    {editing ? "Edit Category" : `New ${form.type} Category`}
                  </h2>
                  {!editing && (
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setSheet("choose");
                      }}
                      className="text-xs font-semibold text-brand-700"
                    >
                      Back
                    </button>
                  )}
                </div>

                <div>
                  <input
                    type="text"
                    autoFocus
                    value={form.name}
                    onChange={(e) => {
                      setError("");
                      setForm((f) => ({ ...f, name: e.target.value }));
                    }}
                    placeholder="e.g. Side hustle, Groceries"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-700 focus:bg-white"
                  />
                  {error && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600">
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-2xl bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 py-3.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(16,35,58,0.18)] transition active:scale-[0.99] disabled:opacity-60"
                >
                  {saving ? "Saving…" : editing ? "Update Category" : "Save Category"}
                </button>

                {editing?._id && (
                  <button
                    type="button"
                    onClick={() => askDelete(editing, form.type)}
                    className="flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:opacity-80"
                  >
                    <Trash2 size={14} /> Delete category
                  </button>
                )}
              </form>
            )}

            {sheet === "confirm-delete" && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-ink">
                    Delete category?
                  </h2>
                  <p className="text-xs text-slate-500">
                    Remove <span className="font-semibold text-ink">{pendingDelete?.name}</span> from your list.
                  </p>
                </div>

                {error && (
                  <p className="text-xs font-medium text-rose-600">{error}</p>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={closeSheet}
                    disabled={deleting}
                    className="rounded-2xl border border-slate-200 bg-white py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={confirmRemove}
                    disabled={deleting}
                    className="rounded-2xl bg-rose-600 py-3 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                  >
                    {deleting ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}