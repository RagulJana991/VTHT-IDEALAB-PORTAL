import { useState, useEffect } from "react";
import { promptInstall, isAppInstalled } from "../utils/pwa";

function PWAInstallButton() {
    const [installable, setInstallable] = useState(false);
    const [installed, setInstalled] = useState(isAppInstalled());

    useEffect(() => {
        // Check if already installed
        if (installed) return;

        // Listen for custom event from our PWA utility
        const handleInstallAvailable = () => setInstallable(true);
        const handleInstallCompleted = () => {
            setInstallable(false);
            setInstalled(true);
        };

        window.addEventListener("pwa-install-available", handleInstallAvailable);
        window.addEventListener("pwa-install-completed", handleInstallCompleted);

        return () => {
            window.removeEventListener("pwa-install-available", handleInstallAvailable);
            window.removeEventListener("pwa-install-completed", handleInstallCompleted);
        };
    }, [installed]);

    const handleInstallClick = async () => {
        const success = await promptInstall();
        if (success) {
            setInstallable(false);
            setInstalled(true);
        }
    };

    if (!installable || installed) return null;

    return (
        <div style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 1001,
        }}>
            <button
                onClick={handleInstallClick}
                style={{
                    backgroundColor: "#3b82f6",
                    color: "white",
                    border: "none",
                    padding: "12px 24px",
                    borderRadius: "12px",
                    fontWeight: "700",
                    fontSize: "14px",
                    cursor: "pointer",
                    boxShadow: "0 10px 15px -3px rgba(59, 130, 246, 0.5)",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    animation: "bounce 2s infinite"
                }}
            >
                <span>📲</span> Install App
            </button>

            <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
      `}</style>
        </div>
    );
}

export default PWAInstallButton;
