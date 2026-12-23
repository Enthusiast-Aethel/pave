import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  FileText,
  Home,
  LayoutGrid,
  TrendingUp,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useLogoutSheet } from "../context/LogoutContext";
import TransactPopup from "./TransactPopup";
import MenuSheet from "./MenuSheet";

const tabs = [
  { key: "home", to: "/", labelKey: "home", fallback: "Home", icon: Home },
  { key: "statement", to: "/statement", labelKey: "statement", fallback: "Statement", icon: FileText },
  { key: "transact", to: null, labelKey: "transact", fallback: "Transact", icon: ArrowLeftRight, center: true },
  { key: "insights", to: "/insights", labelKey: "insights", fallback: "Insights", icon: TrendingUp },
  { key: "menu", to: null, labelKey: "menu", fallback: "Menu", icon: LayoutGrid },
];

export default function BottomNav() {
  const [transactOpen, setTransactOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { openLogoutSheet } = useLogoutSheet();

  const handleTabClick = (tab) => {
    if (tab.key === "transact") {
      setMenuOpen(false);
      setTransactOpen(true);
      return;
    }
    if (tab.key === "menu") {
      setTransactOpen(false);
      setMenuOpen(true);
      return;
    }
    setTransactOpen(false);
    setMenuOpen(false);
    navigate(tab.to);
  };

  const handleLogoutClick = () => {
    setMenuOpen(false);
    openLogoutSheet();
  };

  return (
    <>
      <nav
        aria-label="Main navigation"
        className="fixed bottom-0 left-1/2 z-40 flex h-16 w-full max-w-[430px] -translate-x-1/2 items-center justify-around rounded-none border-t border-slate-200/90 bg-white px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(15,23,42,0.05)]"
      >
        {tabs.map((tab) => {
          const { key, to, labelKey, fallback, icon: Icon, center } = tab;
          const label = t(labelKey, fallback);
          const isActive =
            (to && pathname === to) ||
            (key === "statement" && pathname === "/transactions") ||
            (key === "transact" && transactOpen) ||
            (key === "menu" && menuOpen);

          if (center) {
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleTabClick(tab)}
                aria-label={label}
                className="relative z-10 -mt-3 flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full border-0 bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-[0_4px_12px_rgba(16,35,58,0.28)] ring-0 outline-none transition active:scale-95"
              >
                <Icon size={22} strokeWidth={2.2} />
              </button>
            );
          }

          return (
            <button
              key={key}
              type="button"
              onClick={() => handleTabClick(tab)}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-1 text-[10px] font-semibold uppercase tracking-tight transition-colors ${
                isActive ? "text-brand-700" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>

      <TransactPopup open={transactOpen} onClose={() => setTransactOpen(false)} />
      <MenuSheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onLogout={handleLogoutClick}
      />
    </>
  );
}