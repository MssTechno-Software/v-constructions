export function EmptyState({ icon: Icon, title, description, action, compact = false }) {
  return (
    <div className={`flex flex-col items-center text-center ${compact ? 'px-4 py-9' : 'px-6 py-16'}`}>
      {Icon && (
        <div className="relative mb-5">
          <span className="absolute inset-0 -m-2 rounded-2xl bg-brand-tint/70 blur-md" aria-hidden="true" />
          <div className="relative flex h-12 w-12 animate-float items-center justify-center rounded-2xl border border-brand/15 bg-gradient-to-b from-white to-brand-tint text-brand">
            <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
          </div>
        </div>
      )}
      <h3 className="text-base font-semibold text-text">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm leading-6 text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
