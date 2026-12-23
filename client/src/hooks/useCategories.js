import { useCallback, useEffect, useState } from "react";
import api from "../api";

const BUILT_IN_BY_TYPE = {
  Income: new Set(["salary"]),
  Expenses: new Set(["rent"]),
  Savings: new Set(),
};

export function isBuiltInCategory(cat, type) {
  const name = (cat?.name || "").trim().toLowerCase();
  return BUILT_IN_BY_TYPE[type]?.has(name) ?? false;
}

function normalizeCategoriesResponse(data) {
  const grouped = { Income: [], Expenses: [], Savings: [] };
  if (!data) return grouped;

  // Handle flat array response: [{ name, type, ... }]
  if (Array.isArray(data)) {
    for (const item of data) {
      const t = item?.type;
      if (t && grouped[t]) grouped[t].push(item);
    }
    return grouped;
  }

  // Handle grouped object response: { Income: [], Expenses: [], Savings: [] }
  return {
    Income: Array.isArray(data.Income) ? data.Income : [],
    Expenses: Array.isArray(data.Expenses) ? data.Expenses : [],
    Savings: Array.isArray(data.Savings) ? data.Savings : [],
  };
}

function shouldShowCategory(cat, type) {
  if (!cat || cat.hidden) return false;
  // Always show user-created categories (either flagged isCustom or created with a DB _id)
  if (cat.isCustom === true) return true;
  if (cat.isCustom === false) return isBuiltInCategory(cat, type);
  // If backend doesn't send isCustom at all, show it if it has an _id or is built-in
  return Boolean(cat._id) || isBuiltInCategory(cat, type);
}

export default function useCategories() {
  const [raw, setRaw] = useState({ Income: [], Expenses: [], Savings: [] });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/categories");
      setRaw(normalizeCategoriesResponse(data));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const categories = {
    Income: raw.Income.filter((c) => shouldShowCategory(c, "Income")).map((c) => c.name),
    Expenses: raw.Expenses.filter((c) => shouldShowCategory(c, "Expenses")).map((c) => c.name),
    Savings: raw.Savings.filter((c) => shouldShowCategory(c, "Savings")).map((c) => c.name),
  };

  return { categories, raw, loading, reload: load };
}