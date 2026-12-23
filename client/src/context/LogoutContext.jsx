import { createContext, useCallback, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "./AuthContext";
import { useLanguage } from "./LanguageContext";

const LogoutContext = createContext(null);

export function LogoutProvider({ children }) {
  const { logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const openLogoutSheet = useCallback(() => {
    setOpen(true);
  }, []);

  const closeLogoutSheet = useCallback(() => {
    if (!busy) setOpen(false);
  }, [busy]);

  const confirmLogout = useCallback(async () => {
    setBusy(true);
    try {
      await logout?.();
    } finally {
      localStorage.removeItem("token");
      setBusy(false);
      setOpen(false);
      navigate("/login", { replace: true });
    }
  }, [logout, navigate]);

  return (
    <LogoutContext.Provider
      value={{
        isLogoutSheetOpen: open,
        openLogoutSheet,
        closeLogoutSheet,
        confirmLogout,
      }}
    >
      {children}

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/50"
          onClick={closeLogoutSheet}
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-sheet-title"
        >
          <div
            className="w-full max-w-[430px] rounded-t-3xl bg-white px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-3 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-5 h-1.5 w-11 rounded-full bg-slate-200" />

            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-600 text-white shadow-[0_6px_18px_rgba(225,29,72,0.28)]">
              <LogOut size={24} />
            </span>

            <h2 id="logout-sheet-title" className="mt-4 text-lg font-bold text-ink">
              {t("log_out_title")}
            </h2>
            <p className="mt-1 text-xs text-slate-500">{t("log_out_body")}</p>

            <button
              type="button"
              disabled={busy}
              onClick={confirmLogout}
              className="mt-6 w-full rounded-2xl bg-rose-600 py-3.5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(225,29,72,0.22)] transition hover:bg-rose-700 active:scale-[0.99] disabled:opacity-60"
            >
              {busy ? t("please_wait") : t("log_out")}
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={closeLogoutSheet}
              className="mt-3 w-full py-2 text-xs font-semibold text-brand-700 transition hover:opacity-80 disabled:opacity-60"
            >
              {t("stay_signed_in")}
            </button>
          </div>
        </div>
      )}
    </LogoutContext.Provider>
  );
}

export function useLogoutSheet() {
  const ctx = useContext(LogoutContext);
  if (!ctx) {
    throw new Error("useLogoutSheet must be used within a LogoutProvider");
  }
  return ctx;
}