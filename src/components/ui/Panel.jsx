/** Surface card with an optional header row. */
export function Panel({ title, icon: Icon, meta, actions, children, className = '', bodyClassName = 'p-5 sm:p-6', id, description }) {
  return (
    <section id={id} className={`min-w-0 rounded-2xl border border-line/80 bg-surface shadow-soft ${className}`}>
      {(title || actions) && (
        <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line-soft px-5 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {Icon && (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-brand-strong">
                <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <h2 className="flex items-center gap-2 truncate text-[15px] font-semibold text-text">
                {title}
                {meta != null && <span className="tabular rounded-full bg-line-soft px-2 py-0.5 text-xs font-medium text-muted">{meta}</span>}
              </h2>
              {description && <p className="truncate text-xs text-muted">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  )
}
