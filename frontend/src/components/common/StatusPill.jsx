const STATUS_LABELS = {
  ok: 'Supported',
  warn: 'Caution',
  bad: 'Conflicting',
  unk: 'Unverified',
};

export function StatusPill({ status = 'unk', children, className = '' }) {
  return (
    <span className={`st st-${status} ${className}`.trim()}>
      {children ?? STATUS_LABELS[status] ?? 'Unverified'}
    </span>
  );
}

export function Tag({ children, className = '', style }) {
  return (
    <span className={`tag ${className}`.trim()} style={style}>
      {children}
    </span>
  );
}

export function CitationChip({ active = false, children, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`cite ${active ? 'on' : ''} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
