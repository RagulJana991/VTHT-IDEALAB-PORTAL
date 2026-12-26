function Badge({ label, type = "default", icon: Icon = null }) {
  const styles = {
    default: {
      backgroundColor: "#f1f5f9",
      color: "#475569",
      border: "1px solid #cbd5e1",
    },
    success: {
      backgroundColor: "#dcfce7",
      color: "#15803d",
      border: "1px solid #86efac",
    },
    warning: {
      backgroundColor: "#fef3c7",
      color: "#b45309",
      border: "1px solid #fde047",
    },
    danger: {
      backgroundColor: "#fee2e2",
      color: "#b91c1c",
      border: "1px solid #fca5a5",
    },
    error: {
      backgroundColor: "#fee2e2",
      color: "#b91c1c",
      border: "1px solid #fca5a5",
    },
    info: {
      backgroundColor: "#e0f2fe",
      color: "#0369a1",
      border: "1px solid #7dd3fc",
    },
  };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        padding: "3px 10px",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: "600",
        whiteSpace: "nowrap",
        ...styles[type],
      }}
    >
      {Icon && <Icon size={12} />}
      {label}
    </span>
  );
}

export default Badge;
