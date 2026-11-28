/**
 * GroupCard component for grouping related chevron rows
 * Similar to iOS Settings category sections
 */
export default function GroupCard({ title, children, className = "" }) {
  return (
    <div className={`mb-4 ${className}`}>
      {title && (
        <h2 className="mb-2 px-1 text-xs font-bold text-slate-500 uppercase tracking-wider">
          {title}
        </h2>
      )}
      <div className="space-y-1">{children}</div>
    </div>
  );
}