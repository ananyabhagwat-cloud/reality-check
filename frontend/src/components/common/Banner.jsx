export function Banner({
  variant = 'info',
  role,
  className = '',
  style,
  children,
}) {
  const defaultRole = variant === 'bad' ? 'alert' : variant === 'ok' ? 'status' : undefined;
  return (
    <div
      className={`banner banner-${variant} ${className}`.trim()}
      role={role ?? defaultRole}
      style={style}
    >
      {children}
    </div>
  );
}
