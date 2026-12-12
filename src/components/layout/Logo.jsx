/** V Constructions mark: a "V" set on a ground line, read as both monogram and roof truss. */
/** `solid` renders the mark on a charcoal tile for use on light surfaces (documents, print). */
export function LogoMark({ size = 32, className = '', solid = false, tile = '#151B3B' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      {solid ? (
        <rect width="32" height="32" rx="6" fill={tile} />
      ) : (
        <>
          <rect width="32" height="32" rx="6" fill="#fff" fillOpacity="0.08" />
          <rect x="0.5" y="0.5" width="31" height="31" rx="5.5" fill="none" stroke="#fff" strokeOpacity="0.14" />
        </>
      )}
      <path d="M8 8.5h4.2L16 19.9l3.8-11.4H24l-6.1 15h-3.8z" fill="#fff" />
      <path d="M8 25h16" stroke="#D68B3A" strokeWidth="2" />
    </svg>
  )
}

export function Logo({ collapsed = false }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <LogoMark className="shrink-0" />
      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <p className="nav-label truncate text-[15px] font-semibold tracking-tight text-white">V Constructions</p>
          <p className="truncate text-[11px] font-medium uppercase tracking-[0.12em] text-brand-soft/80">Site Reporting</p>
        </div>
      )}
    </div>
  )
}
