
const VARIANTS = {
  primary: "sh-btn-primary",
  ghost: "sh-btn-ghost",
  outline: "sh-btn-outline",
  glass: "sh-btn-glass",
};

const SIZES = {
  small: "sh-btn-small",
  normal: "",
  big: "sh-btn-big",
};

export default function Button({
  variant = "primary",
  size = "normal",
  type = "button",
  onClick,
  disabled = false,
  className = "",
  children,
}) {
  const classes = ["sh-btn", VARIANTS[variant] || VARIANTS.primary, SIZES[size] || "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
