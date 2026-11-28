import { ChevronRight } from "lucide-react";

/**
 * Chevron row component for mobile-style settings navigation
 * Similar to iOS Settings app rows
 */
export default function ChevronRow({
  icon: Icon,
  label,
  subtitle,
  to,
  onClick,
  chevron = true,
  disabled = false,
  className = "",
}) {
  const content = (
    <>
      <div className="flex items-center gap-3">
          {Icon && (
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Icon size={19} />
            </span>
          )}
          <div>
            <p className="text-sm font-bold text-ink">{label}</p>
            {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
          </div>
          <ChevronRight size={18} className="text-slate-400" />
        </div>
    </>
  );

  const baseClasses = `flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 text-left shadow-sm transition hover:bg-slate-50 ${
    disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
  } ${className}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={baseClasses}
      >
        {content}
      </button>
    );
  }

  return (
    <Link to={to} className={baseClasses}>
      {content}
    </Link>
  );
}