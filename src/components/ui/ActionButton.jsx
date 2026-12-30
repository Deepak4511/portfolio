export default function ActionButton({
  href,
  variant = "primary",
  external = false,
  className = "",
  children,
  ...props
}) {
  const variantClass =
    variant === "navy"
      ? "ui-btn ui-btn--navy"
      : variant === "blue"
        ? "ui-btn ui-btn--blue"
        : "ui-btn";

  const classes = `${variantClass} ${className}`.trim();

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
