import { X, ArrowDownLeft, ArrowUpRight, PiggyBank, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function TransactPopup({ open, onClose }) {
  const navigate = useNavigate();

  if (!open) return null;

  const handleOption = (type) => {
    onClose();
    navigate(`/transactions/add?type=${type}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/40" onClick={onClose}>
      <div
          className="max-h-[90dvh] w-full max-w-[430px] mx-auto overflow-y-auto rounded-t-3xl bg-white p-5 pb-[calc(2rem+env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto w-12 h-1.5 rounded-full bg-slate-200 mb-6" />
        
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-ink">Transact</h2>
          <button onClick={onClose} className="rounded-full bg-slate-100 p-2">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3">
          {[
            { label: "Income", icon: ArrowDownLeft, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Expense", icon: ArrowUpRight, color: "text-orange-600", bg: "bg-orange-50" },
            { label: "Savings", icon: PiggyBank, color: "text-emerald-600", bg: "bg-emerald-50" },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => handleOption(item.label === "Expense" ? "Expenses" : item.label)}
              className="flex w-full items-center gap-4 rounded-2xl border border-slate-100 p-4 transition hover:bg-slate-50"
            >
              <span className={`flex h-12 w-12 items-center justify-center rounded-full ${item.bg} ${item.color}`}>
                <item.icon size={24} />
              </span>
              <div className="text-left">
                <p className="font-bold text-ink">{item.label}</p>
                <p className="text-xs text-slate-500">Record your {item.label.toLowerCase()} transaction</p>
              </div>
              <ChevronRight size={20} className="ml-auto text-slate-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
