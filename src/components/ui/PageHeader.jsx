/** Consistent page heading: optional eyebrow, title, description, actions. */
export function PageHeader({ eyebrow, title, description, actions, children }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand">{eyebrow}</p>}
        <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-text sm:text-[28px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[15px] leading-6 text-muted">{description}</p>}
        {children}
      </div>
      {actions && <div className="no-print flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
