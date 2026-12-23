import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ScreenHeader({ title, subtitle, rightSlot }) {
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 text-white shadow-[0_4px_12px_rgba(16,35,58,0.15)]">
      <div className="relative pt-[calc(1rem+env(safe-area-inset-top))] pb-5 px-5 overflow-hidden">
        {/* Concentric arcs */}
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-white/5" />
        
        <div className="relative flex items-center gap-2.5 min-w-0">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 p-2.5 rounded-xl bg-white/10 hover:bg-white/15 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-2"
            aria-label="Go back"
          >
            <ChevronLeft size={22} strokeWidth={2.2} />
          </button>
          
          <div className="flex-1 px-4 text-center">
            <h1 className="text-lg font-bold tracking-tight">{title}</h1>
            {subtitle && <p className="text-xs text-white/70 mt-0.5">{subtitle}</p>}
          </div>
          
          <div className="w-10 flex shrink-0 items-center gap-2">
            {rightSlot}
          </div>
        </div>
      </div>
    </header>
  );
}
