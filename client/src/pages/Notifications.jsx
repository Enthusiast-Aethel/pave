import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck, ChevronLeft } from "lucide-react";
import api from "../api";
import { useLanguage } from "../context/LanguageContext";

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? "bg-brand-700" : "bg-slate-200"
      }`}
    >
      <span
        className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function formatTime(raw, isSwahili) {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleDateString(isSwahili ? "sw-KE" : "en-KE", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Notifications() {
  const navigate = useNavigate();
  const { t, isSwahili } = useLanguage();

  const [items, setItems] = useState([]);
  const [unreadOnly, setUnreadOnly] = useState(true);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/notifications");
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.notifications || [];
      setItems(list);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const visibleItems = useMemo(() => {
    if (!unreadOnly) return items;
    return items.filter((n) => !n.read && !n.isRead);
  }, [items, unreadOnly]);

  const unreadCount = useMemo(
    () => items.filter((n) => !n.read && !n.isRead).length,
    [items]
  );

  const markAsRead = async (id) => {
    setItems((prev) =>
      prev.map((n) =>
        (n._id || n.id) === id ? { ...n, read: true, isRead: true } : n
      )
    );
    try {
      await api.patch(`/notifications/${id}/read`);
    } catch {
      // Keep optimistic state if endpoint is not yet implemented
    }
  };

  const markAllRead = async () => {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    setItems((prev) => prev.map((n) => ({ ...n, read: true, isRead: true })));
    try {
      await api.post("/notifications/read-all");
    } catch {
      // Keep optimistic state if endpoint is not yet implemented
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-surface pb-28">
      {/* Compact Canopy Header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 px-5 pb-6 pt-[calc(1.25rem+env(safe-area-inset-top))] text-white">
        <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-4 -top-6 h-32 w-32 rounded-full border border-white/10" />

        <div className="relative flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label={t("back")}
            className="-ml-1.5 flex h-8 w-8 items-center justify-center rounded-full text-white/90 transition hover:bg-white/10"
          >
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-base font-bold tracking-tight">
            {isSwahili ? "Arifa" : "Notifications"}
          </h1>
        </div>
        <p className="relative mt-2.5 text-xs text-white/75">
          {isSwahili
            ? "Uthibitisho na masasisho ya akaunti yako."
            : "Confirmations and updates on your accounts."}
        </p>
      </header>

      <main className="mx-auto flex w-full max-w-[430px] flex-1 flex-col px-4 pt-4">
        {/* Controls Row */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Toggle
              checked={unreadOnly}
              onChange={setUnreadOnly}
              label={isSwahili ? "Zisizosomwa pekee" : "Unread only"}
            />
            <span className="text-xs font-medium text-ink">
              {isSwahili ? "Zisizosomwa pekee" : "Unread only"}
            </span>
          </div>

          <button
            type="button"
            onClick={markAllRead}
            disabled={unreadCount === 0 || markingAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-[0_1px_4px_rgba(16,35,58,0.04)] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-55"
          >
            <CheckCheck size={14} className="text-slate-400" />
            {isSwahili ? "Weka Zote Zimesomwa" : "Mark All Read"}
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-1 items-center justify-center py-20">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-brand-700 border-t-transparent" />
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-100/80 text-sky-700">
              <Bell size={20} strokeWidth={2} />
            </span>
            <h2 className="mt-4 text-sm font-bold text-ink">
              {isSwahili ? "Umesasishwa kabisa" : "You are all caught up"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {unreadOnly
                ? isSwahili
                  ? "Huna arifa zozote ambazo hujazisoma."
                  : "You have no unread notifications."
                : isSwahili
                ? "Hakuna arifa zozote kwa sasa."
                : "You have no notifications yet."}
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {visibleItems.map((n) => {
              const id = n._id || n.id;
              const isUnread = !n.read && !n.isRead;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => markAsRead(id)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${
                      isUnread
                        ? "border-sky-200/80 bg-white shadow-[0_2px_8px_rgba(16,35,58,0.05)]"
                        : "border-slate-200/70 bg-white/80"
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        isUnread ? "bg-brand-700" : "bg-transparent"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-ink">
                          {n.title ||
                            (isSwahili ? "Sasisho la akaunti" : "Account update")}
                        </p>
                        <span className="shrink-0 text-[10px] text-slate-400">
                          {formatTime(n.createdAt || n.date, isSwahili)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {n.message || n.body || ""}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}