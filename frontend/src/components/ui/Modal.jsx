import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

function Modal({ 
  isOpen,
  title, 
  children, 
  onClose, 
  className, 
  hideDefaultClose = false, 
  style = {},
  overlayStyle = {} 
}) {
  // If explicitly passed isOpen={false}, do not render
  if (isOpen === false) return null;

  // Lock background scroll when modal is active
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  const modalNode = (
    <div
      className="modal-overlay-wrapper"
      onClick={onClose}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 999999,
        padding: "36px 20px",
        boxSizing: "border-box",
        overflowY: "auto",
        ...overlayStyle
      }}
    >
      <div
        className={className}
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#ffffff",
          color: "#0f172a",
          border: "1px solid #e2e8f0",
          padding: "28px",
          borderRadius: "16px",
          width: className ? undefined : "520px",
          maxWidth: "100%",
          maxHeight: "calc(100vh - 72px)",
          overflowY: "auto",
          boxSizing: "border-box",
          boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.35), 0 0 0 1px rgba(0, 0, 0, 0.05)",
          margin: "auto",
          position: "relative",
          zIndex: 1000000,
          ...style
        }}
      >
        {/* Modal Header */}
        {title && (
          <div style={{ 
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "20px", 
            paddingBottom: "14px",
            borderBottom: "1px solid #f1f5f9"
          }}>
            <h3 style={{ margin: 0, fontWeight: "700", fontSize: "1.2rem", color: "#0f172a", letterSpacing: "-0.01em" }}>
              {title}
            </h3>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: "6px",
                  borderRadius: "8px",
                  color: "#94a3b8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.15s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#fee2e2";
                  e.currentTarget.style.color = "#dc2626";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "#94a3b8";
                }}
              >
                <X size={19} />
              </button>
            )}
          </div>
        )}
        
        {children}
        
        {!hideDefaultClose && (
          <div style={{ marginTop: "24px", textAlign: "right", borderTop: "1px solid #f1f5f9", paddingTop: "16px" }}>
            <button 
              type="button"
              onClick={onClose}
              style={{
                background: "#f1f5f9",
                border: "1px solid #cbd5e1",
                color: "#475569",
                padding: "9px 18px",
                borderRadius: "8px",
                fontSize: "13.5px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.15s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#e2e8f0";
                e.currentTarget.style.color = "#0f172a";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#f1f5f9";
                e.currentTarget.style.color = "#475569";
              }}
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalNode, document.body) : modalNode;
}

export default Modal;
