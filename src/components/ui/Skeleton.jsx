export function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />
}

export function SkeletonRows({ rows = 5, cols = 5 }) {
  return (
    <div role="status" aria-label="Loading" className="divide-y divide-line-soft">
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex items-center gap-4 px-5 py-4 md:gap-6">
          {Array.from({ length: cols }, (_, c) => (
            <Skeleton key={c} className={`h-3.5 ${c === 0 ? 'w-28 md:w-40' : 'w-14 md:w-16'} ${c > 2 ? 'hidden md:block' : ''}`} />
          ))}
        </div>
      ))}
    </div>
  )
}
