import { useState, useEffect } from "react";

function OfflineIndicator() {
    const [isOffline, setIsOffline] = useState(!navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOffline(false);
        const handleOffline = () => setIsOffline(true);

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    if (!isOffline) return null;

    return (
        <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            backgroundColor: "#ef4444",
            color: "white",
            textAlign: "center",
            padding: "8px",
            fontSize: "12px",
            fontWeight: "700",
            zIndex: 2000,
            boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
        }}>
            📡 You are currently offline. Some features may be limited.
        </div>
    );
}

export default OfflineIndicator;
