export function SegmentedControl({
  options = [],
  value,
  onChange,
  ariaLabel = 'Options',
  className = '',
  style,
}) {
  return (
    <div
      className={`seg ${className}`.trim()}
      role="tablist"
      aria-label={ariaLabel}
      style={style}
    >
      {options.map((opt) => {
        const optionValue = typeof opt === 'string' ? opt : opt.value;
        const optionLabel = typeof opt === 'string' ? opt : opt.label;
        const active = value === optionValue;
        return (
          <button
            key={optionValue}
            type="button"
            role="tab"
            aria-selected={active}
            className={active ? 'on' : ''}
            onClick={() => onChange(optionValue)}
          >
            {optionLabel}
          </button>
        );
      })}
    </div>
  );
}
