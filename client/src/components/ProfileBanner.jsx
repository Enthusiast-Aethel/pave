import { Link } from "react-router-dom";
import { ArrowUpRight, UserRound } from "lucide-react";
import { money } from "../utils/format";

/**
 * Profile banner component - the gradient hero at the top of Account screen
 */
export default function ProfileBanner({ form, user }) {
  return (
    <section className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#10233a] via-[#173b51] to-brand-900 p-5 text-white shadow-[0_12px_28px_rgba(16,35,58,0.18)]">
      <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border border-white/10" />
      <div className="relative flex items-center gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold ring-1 ring-white/20">
          {(form?.userName || "P").trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
            Pave account
          </p>
          <p className="mt-1 truncate text-lg font-bold">
            {form?.userName || "Your name"}
          </p>
          <p className="truncate text-xs text-white/70">{user?.email}</p>
        </div>
      </div>
      <div className="relative mt-5 flex items-center justify-between border-t border-white/15 pt-4">
        <div>
          <p className="text-[10px] font-medium text-white/65">Net worth goal</p>
          <p className="mt-0.5 text-sm font-bold">{money(form?.netWorthGoal || 0)}</p>
        </div>
        <Link
          to="/wealth"
          className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
        >
          View progress <ArrowUpRight size={14} />
        </Link>
      </div>
    </section>
  );
}