
export default function Input({
  label,
  id,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  dir,
  icon,
  ...rest
}) {
  return (
    <div className="sh-field">
      {label && (
        <label htmlFor={id}>
          {icon && <i className={icon} aria-hidden="true"></i>}
          {label}
        </label>
      )}
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        dir={dir}
        className={error ? "invalid" : undefined}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
      {error && <p className="error sh-error">{error}</p>}
    </div>
  );
}
