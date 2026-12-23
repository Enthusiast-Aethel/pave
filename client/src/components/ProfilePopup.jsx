import { Link } from "react-router-dom";
import { UserRound, Sliders, LogOut, ChevronRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function ProfilePopup({ open, onClose }) {
  const { logout } = useAuth();

  if (!open) return null;

  return (
      <div className="fixed inset-0 z-50 flex items-end bg-black/40" onClick={onClose}>
      <div
          className="max-h-[90dvh] w-full max-w-[430px] mx-auto overflow-y-auto rounded-t-3xl bg-white p-5 pb-[calc(2rem+env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="mx-auto w-12 h-1.5 rounded-full bg-slate-200 mb-4" />

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 font-bold text-2xl ring-1 ring-brand-100">
            CO
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink">Chief Operating Officer</p>
            <p className="text-xs text-slate-500">Member • Pave Account</p>
          </div>
        </div>

        <div className="h-px bg-slate-100 mb-5" />

        {/* Menu items */}
        <Link
          to="/profile"
          replace
          onClick={onClose}
          className="flex items-center gap-3 rounded-2xl bg-brand-50 px-4 py-3 text-brand-700 transition hover:bg-brand-100"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-700">
            <UserRound size={20} />
          </span>
          <span className="font-semibold text-ink">My Profile</span>
          <ChevronRight size={16} className="ml-auto text-slate-400" />
        </Link>

        <Link
          to="/settings"
          replace
          onClick={onClose}
          className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-ink shadow-sm transition hover:bg-slate-50"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Sliders size={20} />
          </span>
          <span className="font-semibold text-ink">Settings</span>
          <ChevronRight size={16} className="ml-auto text-slate-400" />
        </Link>

        <button
          onClick={() => {
            logout();
            onClose();
          }}
          className="flex items-center gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-rose-600 transition hover:bg-rose-100"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-rose-600">
            <LogOut size={20} />
          </span>
          <span className="font-semibold text-ink">Log Out</span>
        </button>
      </div>
    </div>
  );
}
