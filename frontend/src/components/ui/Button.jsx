function Button({ children, onClick, variant = "primary", disabled = false, style = {}, className = "" }) {
  const baseStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "10px 16px",
    borderRadius: "6px",
    fontWeight: "600",
    border: "none",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.6 : 1,
    transition: "all 0.2s",
  };

  const variants = {
    primary: {
      backgroundColor: "#000B80",
      color: "#ffffff",
    },
    secondary: {
      backgroundColor: "#e5e7eb",
      color: "#111827",
    },
  };

  const combinedStyle = { ...baseStyle, ...variants[variant], ...style };

  return (
    <button
      style={combinedStyle}
      onClick={onClick}
      disabled={disabled}
      className={className}
    >
      {children}
    </button>
  );
}

export default Button;
