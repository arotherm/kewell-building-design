type BrandMarkProps = {
  compact?: boolean
  light?: boolean
  className?: string
}

export function BrandMark({ compact = false, light = false, className = '' }: BrandMarkProps) {
  const ink = light ? '#f4f1e8' : '#111919'
  const accent = '#ff5a36'

  return (
    <div className={`brand-mark ${compact ? 'brand-mark--compact' : ''} ${className}`} aria-label="Kewell Building Design">
      <svg className="brand-mark__symbol" viewBox="0 0 54 54" aria-hidden="true">
        <path d="M8 46V9" fill="none" stroke={ink} strokeWidth="4" />
        <path d="M10 28L31 9" fill="none" stroke={ink} strokeWidth="4" />
        <path d="M17 22L43 46" fill="none" stroke={ink} strokeWidth="4" />
        <path d="M34 8H46V20" fill="none" stroke={accent} strokeWidth="3" />
      </svg>
      {!compact && (
        <span className="brand-mark__type">
          <strong>KEWELL</strong>
          <small>BUILDING DESIGN</small>
        </span>
      )}
    </div>
  )
}
