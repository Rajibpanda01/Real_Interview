function Input({
  label,
  error,
  helperText,
  as = "input",
  className = "",
  ...props
}) {
  const Element = as;

  return (
    <label className={`ui-input ${className}`.trim()}>
      {label ? <span className="ui-input__label">{label}</span> : null}
      <Element className={`ui-input__field${error ? " ui-input__field--error" : ""}`} {...props} />
      {error ? <span className="ui-input__error">{error}</span> : null}
      {!error && helperText ? <span className="ui-input__helper">{helperText}</span> : null}
    </label>
  );
}

export default Input;
