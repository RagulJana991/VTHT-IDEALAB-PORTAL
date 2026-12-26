// PWA Service Worker Registration and Install Prompt
// This file handles PWA installation and service worker registration

let deferredPrompt = null;

// Register Service Worker
export const registerServiceWorker = () => {
    if ('serviceWorker' in navigator) {
        // Skip registration in dev mode to prevent caching issues during development
        if (import.meta.env.DEV) {
            console.log('[PWA] Service Worker registration skipped in development mode');
            return;
        }
        window.addEventListener('load', async () => {
            try {
                // Register service worker at root '/'
                const swPath = '/service-worker.js';
                const swScope = '/';

                const registration = await navigator.serviceWorker.register(swPath, {
                    scope: swScope
                });

                console.log('[PWA] Service Worker registered successfully:', registration.scope);

                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    console.log('[PWA] New service worker found, installing...');

                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            // New service worker available, show update notification
                            showUpdateNotification();
                        }
                    });
                });

            } catch (error) {
                console.error('[PWA] Service Worker registration failed:', error);
            }
        });
    } else {
        console.log('[PWA] Service Workers not supported in this browser');
    }
};

// Show update notification
const showUpdateNotification = () => {
    if (window.confirm('A new version is available! Reload to update?')) {
        window.location.reload();
    }
};

// Handle install prompt
export const setupInstallPrompt = () => {
    window.addEventListener('beforeinstallprompt', (e) => {
        // Prevent the mini-infobar from appearing on mobile
        e.preventDefault();

        // Store the event for later use
        deferredPrompt = e;

        console.log('[PWA] Install prompt available');

        // Show custom install button
        showInstallButton();
    });

    // Track installation
    window.addEventListener('appinstalled', () => {
        console.log('[PWA] App installed successfully');
        deferredPrompt = null;
        hideInstallButton();

        // Track analytics (optional)
        if (window.gtag) {
            window.gtag('event', 'pwa_install', {
                event_category: 'PWA',
                event_label: 'App Installed'
            });
        }
    });
};

// Show install button
const showInstallButton = () => {
    const installButton = document.getElementById('pwa-install-button');
    if (installButton) {
        installButton.style.display = 'block';
    }

    // Dispatch custom event for React components
    window.dispatchEvent(new CustomEvent('pwa-install-available'));
};

// Hide install button
const hideInstallButton = () => {
    const installButton = document.getElementById('pwa-install-button');
    if (installButton) {
        installButton.style.display = 'none';
    }

    // Dispatch custom event for React components
    window.dispatchEvent(new CustomEvent('pwa-install-completed'));
};

// Trigger install prompt
export const promptInstall = async () => {
    if (!deferredPrompt) {
        console.log('[PWA] Install prompt not available');
        return false;
    }

    // Show the install prompt
    deferredPrompt.prompt();

    // Wait for the user's response
    const { outcome } = await deferredPrompt.userChoice;

    console.log(`[PWA] User response to install prompt: ${outcome}`);

    // Clear the deferred prompt
    deferredPrompt = null;

    return outcome === 'accepted';
};

// Check if app is installed
export const isAppInstalled = () => {
    // Check if running in standalone mode
    if (window.matchMedia('(display-mode: standalone)').matches) {
        return true;
    }

    // Check if running as PWA on iOS
    if (window.navigator.standalone === true) {
        return true;
    }

    return false;
};

// Check if app is installable
export const isAppInstallable = () => {
    return deferredPrompt !== null;
};

// Online/Offline status
export const setupOnlineOfflineHandlers = () => {
    window.addEventListener('online', () => {
        console.log('[PWA] Back online');
        document.body.classList.remove('offline');
        document.body.classList.add('online');

        // Dispatch custom event
        window.dispatchEvent(new CustomEvent('pwa-online'));

        // Show notification
        showToast('You are back online!', 'success');
    });

    window.addEventListener('offline', () => {
        console.log('[PWA] Gone offline');
        document.body.classList.remove('online');
        document.body.classList.add('offline');

        // Dispatch custom event
        window.dispatchEvent(new CustomEvent('pwa-offline'));

        // Show notification
        showToast('You are offline. Some features may be limited.', 'warning');
    });

    // Set initial state
    if (navigator.onLine) {
        document.body.classList.add('online');
    } else {
        document.body.classList.add('offline');
    }
};

// Simple toast notification
const showToast = (message, type = 'info') => {
    // Dispatch custom event for React components to handle
    window.dispatchEvent(new CustomEvent('pwa-toast', {
        detail: { message, type }
    }));
};

// Request notification permission
export const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
        console.log('[PWA] Notifications not supported');
        return false;
    }

    if (Notification.permission === 'granted') {
        return true;
    }

    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }

    return false;
};

// Show notification
export const showNotification = (title, options = {}) => {
    if (Notification.permission === 'granted') {
        if (navigator.serviceWorker) {
            navigator.serviceWorker.ready.then((registration) => {
                registration.showNotification(title, {
                    icon: '/icons/icon-192x192.png',
                    badge: '/icons/icon-72x72.png',
                    vibrate: [200, 100, 200],
                    ...options
                });
            });
        } else {
            new Notification(title, {
                icon: '/icons/icon-192x192.png',
                ...options
            });
        }
    }
};

// Initialize PWA features
export const initializePWA = () => {
    console.log('[PWA] Initializing...');

    registerServiceWorker();
    setupInstallPrompt();
    setupOnlineOfflineHandlers();

    console.log('[PWA] Initialized successfully');
    console.log('[PWA] App installed:', isAppInstalled());
    console.log('[PWA] Online status:', navigator.onLine);
};

// Export all functions
export default {
    registerServiceWorker,
    setupInstallPrompt,
    promptInstall,
    isAppInstalled,
    isAppInstallable,
    setupOnlineOfflineHandlers,
    requestNotificationPermission,
    showNotification,
    initializePWA
};
