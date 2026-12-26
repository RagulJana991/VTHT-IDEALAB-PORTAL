import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/responsive.css' // Import responsive foundation
import App from './App.jsx'
import { initializePWA } from './utils/pwa'

// Initialize PWA (Service Worker, Install Prompt, etc.)
initializePWA();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
