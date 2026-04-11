function Button({ children, variant = "primary", href = "#", className = "" }) {
  return (
    <a className={`button button--${variant} ${className}`.trim()} href={href}>
      {children}
    </a>
  );
}

export default Button;
