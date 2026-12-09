import { Link } from 'react-router-dom';

export function LogoMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="15" cy="15" r="15" fill="#131117" />
      <circle cx="14" cy="14" r="7" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
      <path d="M19 19l4 4" stroke="#BCA9F7" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M11 14l2.2 2.2L17.4 12" fill="none" stroke="#BCA9F7" strokeWidth="1.8" />
    </svg>
  );
}

export function RailLogoMark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="15" cy="15" r="15" fill="#BCA9F7" />
      <circle cx="14" cy="14" r="7" fill="none" stroke="#131117" strokeWidth="1.8" />
      <path
        d="M19 19l4 4M11 14l2.2 2.2L17.4 12"
        fill="none"
        stroke="#131117"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandLogo({ to = '/', showIcon = true, className = '' }) {
  const content = (
    <>
      {showIcon && <LogoMark />}
      Reality<em>Check</em>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`logo ${className}`.trim()} aria-label="Reality Check home">
        {content}
      </Link>
    );
  }

  return <span className={`logo ${className}`.trim()}>{content}</span>;
}
