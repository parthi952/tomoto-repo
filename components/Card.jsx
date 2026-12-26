export function Card({ title, subtitle, action, children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-stone-200 bg-white p-6 ${className}`}
    >
      {(title || subtitle || action) && (
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            {title && (
              <h2 className="text-base font-semibold text-stone-900">{title}</h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-stone-500">{subtitle}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
