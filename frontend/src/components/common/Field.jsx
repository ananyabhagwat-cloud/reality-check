export function Field({
  id,
  label,
  labelRight,
  help,
  error = false,
  mono = false,
  className = '',
  inputClassName = '',
  ...inputProps
}) {
  const inputClasses = ['input', mono ? 'mono' : '', error ? 'err' : '', inputClassName]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`field ${className}`.trim()}>
      {(label || labelRight) && (
        <div className={labelRight ? 'row between' : undefined}>
          {label && <label htmlFor={id}>{label}</label>}
          {labelRight}
        </div>
      )}
      <input id={id} className={inputClasses} {...inputProps} />
      {help && <span className={`help ${error ? 'err' : ''}`.trim()}>{help}</span>}
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  help,
  error = false,
  className = '',
  inputClassName = '',
  ...textareaProps
}) {
  const inputClasses = ['input', error ? 'err' : '', inputClassName].filter(Boolean).join(' ');

  return (
    <div className={`field ${className}`.trim()}>
      {label && <label htmlFor={id}>{label}</label>}
      <textarea id={id} className={inputClasses} {...textareaProps} />
      {help && <span className={`help ${error ? 'err' : ''}`.trim()}>{help}</span>}
    </div>
  );
}
