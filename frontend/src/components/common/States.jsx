export function Card({ variant = 'default', soft = false, className = '', style, children, ...props }) {
  const baseClass = variant === 'dark' ? 'card-dark' : 'card';
  const classes = [baseClass, soft ? 'card-soft' : '', className].filter(Boolean).join(' ');
  return (
    <div className={classes} style={style} {...props}>
      {children}
    </div>
  );
}

export function EmptyState({ icon, title, description, action, role }) {
  return (
    <div className="empty" role={role}>
      {icon && (
        <span className="ico" aria-hidden="true">
          {icon}
        </span>
      )}
      {title && <h2 className="d3">{title}</h2>}
      {description && <p className="muted small">{description}</p>}
      {action}
    </div>
  );
}

export function Skeleton({ width = '100%', height, className = '', style }) {
  return (
    <div
      className={`sk ${className}`.trim()}
      style={{ width, ...(height ? { height } : {}), ...style }}
    />
  );
}

export function PlaceholderBox({ children, className = '', style }) {
  return (
    <div className={`ph ${className}`.trim()} style={style}>
      {children}
    </div>
  );
}
