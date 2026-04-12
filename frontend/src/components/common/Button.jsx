function Button({
  children,
  variant = "primary",
  href,
  className = "",
  type = "button",
  disabled = false,
  onClick,
  ...props
}) {
  const classes = `button button--${variant} ${className}`.trim();

  if (href) {
    function handleClick(event) {
      if (disabled) {
        event.preventDefault();
        return;
      }

      onClick?.(event);
    }

    return (
      <a
        className={classes}
        href={href}
        aria-disabled={disabled || undefined}
        onClick={handleClick}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      className={classes}
      type={type}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
