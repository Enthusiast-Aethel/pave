import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Receipt,
  Target,
  PieChart,
  Tags,
  TrendingUp,
  Landmark,
  Settings,
  Bell,
  LogOut,
  Wallet,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useLogoutSheet } from "../context/LogoutContext";

const MENU_ITEMS = [
  {
    key: "my_profile",
    label: "My Profile",
    to: "/profile",
    icon: User,
    bg: "bg-sky-50",
    color: "text-sky-600",
  },
  {
    key: "bills",
    label: "Bills",
    to: "/bills",
    icon: Receipt,
    bg: "bg-violet-50",
    color: "text-violet-600",
  },
  {
    key: "goals",
    label: "Goals",
    to: "/goals",
    icon: Target,
    bg: "bg-emerald-50",
    color: "text-emerald-600",
  },
  {
    key: "budget",
    label: "Budget",
    to: "/budget",
    icon: Wallet,
    bg: "bg-teal-50",
    color: "text-teal-600",
  },
  {
    key: "budget_plan",
    label: "Budget Plan",
    to: "/budget/plan",
    icon: PieChart,
    bg: "bg-cyan-50",
    color: "text-cyan-600",
  },
  {
    key: "categories",
    label: "Categories",
    to: "/categories",
    icon: Tags,
    bg: "bg-amber-50",
    color: "text-amber-600",
  },
  {
    key: "investments",
    label: "Investments",
    to: "/investments",
    icon: TrendingUp,
    bg: "bg-orange-50",
    color: "text-orange-600",
  },
  {
    key: "wealth",
    label: "Wealth",
    to: "/wealth",
    icon: Landmark,
    bg: "bg-indigo-50",
    color: "text-indigo-600",
  },
  {
    key: "notifications",
    label: "Notifications",
    to: "/notifications",
    icon: Bell,
    bg: "bg-rose-50",
    color: "text-rose-600",
  },
  {
    key: "settings",
    label: "Settings",
    to: "/settings",
    icon: Settings,
    bg: "bg-slate-100",
    color: "text-slate-600",
  },
];

export default function MenuSheet({ open, onClose, onLogout }) {
  const navigate = useNavigate();
  const { t, isSwahili } = useLanguage();
  const { openLogoutSheet } = useLogoutSheet();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleNavigate = (to) => {
    onClose?.();
    navigate(to);
  };

  const handleLogoutClick = () => {
    onClose?.();
    if (onLogout) {
      onLogout();
    } else {
      openLogoutSheet();
    }
  };

  const itemLabel = (item) => {
    if (item.key === "my_profile") return t("my_profile");
    if (item.key === "settings") return isSwahili ? "Mipangilio" : "Settings";
    return item.label;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t("menu")}
    >
      <div
        className="w-full max-w-[430px] rounded-t-3xl bg-white px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_32px_rgba(15,23,42,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-300" />

        <h2 className="mb-5 text-base font-bold text-ink">{t("menu")}</h2>

        {/* 4-column circular icon grid */}
        <div className="grid grid-cols-4 gap-x-2 gap-y-5">
          {MENU_ITEMS.map((item) => {
            const { key, to, icon: Icon, bg, color } = item;
            const label = itemLabel(item);
            return (
              <button
                key={to}
                type="button"
                onClick={() => handleNavigate(to)}
                className="flex min-w-0 flex-col items-center gap-2 text-center transition active:scale-95"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${bg} ${color}`}
                >
                  <Icon size={20} strokeWidth={1.9} />
                </span>
                <span className="text-[11px] font-semibold leading-tight text-slate-700">
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Full-width Log Out button */}
        <button
          type="button"
          onClick={handleLogoutClick}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 active:scale-[0.99]"
        >
          <LogOut size={18} strokeWidth={2} />
          {t("log_out")}
        </button>
      </div>
    </div>
  );
}