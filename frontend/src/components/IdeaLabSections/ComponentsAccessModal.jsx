import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Cpu, 
  KeyRound, 
  ShieldCheck, 
  X, 
  Eye, 
  EyeOff, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Hash, 
  Lock,
  LogOut,
  Sparkles,
  Layers,
  DoorOpen,
  Archive
} from 'lucide-react';
import API_BASE_URL from '../../config/api';
import './ComponentsAccessModal.css';

/* ── Floating Action Button on Landing Page ── */
export function ComponentsFloatingBtn({ onClick }) {
  return (
    <button 
      className="components-floating-btn" 
      onClick={onClick}
      title="View Available AICTE IDEA Lab Components"
      aria-label="Open Components Portal"
    >
      <div className="components-floating-icon-box">
        <Cpu size={22} strokeWidth={2.2} />
      </div>
      <div className="components-floating-text-block">
        <span className="components-floating-badge">AICTE IDEA LAB</span>
        <span className="components-floating-main-title">Components</span>
      </div>
    </button>
  );
}

/* ── Components Access & Verification Modal ── */
export function ComponentsAccessModal({ isOpen, onClose }) {
  const [vhNumber, setVhNumber] = useState('');
  const [passkey, setPasskey] = useState('');
  const [showPasskey, setShowPasskey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Authenticated state (always starts false on fresh open)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLocations, setShowLocations] = useState(false);
  const [userData, setUserData] = useState(null);

  const [components, setComponents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Reset all state so each opening is a fresh entry
  const resetFreshEntry = () => {
    setIsAuthenticated(false);
    setShowLocations(false);
    setUserData(null);
    setVhNumber('');
    setPasskey('');
    setShowPasskey(false);
    setError(null);
    setSearchTerm('');
    setComponents([]);
    sessionStorage.removeItem('aicte_comp_auth');
    sessionStorage.removeItem('aicte_comp_user');
    sessionStorage.removeItem('aicte_comp_show_locations');
  };

  // Close handler that guarantees token and state refresh
  const handleClose = () => {
    resetFreshEntry();
    onClose();
  };

  // Automatically reset when modal opens or closes
  useEffect(() => {
    if (!isOpen) {
      resetFreshEntry();
    }
  }, [isOpen]);

  // Fetch components when authenticated
  const fetchAvailableComponents = async (hasLocations = showLocations) => {
    try {
      const url = hasLocations 
        ? `${API_BASE_URL}/api/components/list.php?passkey=IDEALAB!%40%23`
        : `${API_BASE_URL}/api/components/list.php?role=student`;
      const res = await fetch(url);
      const result = await res.json();
      if (result.status === 'success' && Array.isArray(result.data)) {
        setComponents(result.data);
      }
    } catch (err) {
      console.error('Failed to load components:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchAvailableComponents(showLocations);
    }
  }, [isAuthenticated]);

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!vhNumber.trim()) {
      setError('Please enter your VH Number.');
      return;
    }
    if (!passkey.trim()) {
      setError('Please enter the pass key.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/components/access_log.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vh_number: vhNumber.trim(),
          passkey: passkey.trim()
        })
      });
      const result = await response.json();

      if (result.status === 'success') {
        const hasLocations = result.show_locations === true;
        setIsAuthenticated(true);
        setShowLocations(hasLocations);
        setUserData(result.user);
        
        if (Array.isArray(result.components)) {
          setComponents(result.components);
        } else {
          fetchAvailableComponents(hasLocations);
        }
      } else {
        setError(result.message || 'Verification failed. Please check your credentials.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutSession = () => {
    resetFreshEntry();
  };

  if (!isOpen) return null;

  // Filter components (strictly by name ONLY)
  const filteredComponents = components.filter(c => 
    (c.component_name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="components-modal-overlay" onClick={handleClose}>
      <div className="components-modal-container" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div className="components-modal-header">
          <div className="components-modal-header-info">
            <div className="components-modal-header-icon">
              <Cpu size={26} strokeWidth={2.2} />
            </div>
            <div>
              <h2 className="components-modal-header-title">Components Catalog</h2>
              <p className="components-modal-header-sub">AICTE IDEA Lab Hardware & Equipment Inventory</p>
            </div>
          </div>

          <button 
            className="components-modal-close-btn" 
            onClick={handleClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="components-modal-body">
          {!isAuthenticated ? (
            /* ── Step 1: Verification Form ── */
            <div className="components-auth-card">
              <div className="components-auth-badge">
                <ShieldCheck size={15} />
                <span>Authorized Lab Access</span>
              </div>

              <h3 className="components-auth-title">Verify Credentials</h3>
              <p className="components-auth-desc">
                Please enter your registered <strong>VH Number</strong> and the permanent <strong>Pass Key</strong> to unlock the list of available components.
              </p>

              {error && (
                <div style={{
                  padding: '12px 16px',
                  borderRadius: '10px',
                  backgroundColor: '#fee2e2',
                  border: '1px solid #f87171',
                  color: '#991b1b',
                  fontSize: '0.875rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '18px',
                  textAlign: 'left'
                }}>
                  <AlertCircle size={18} style={{ flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Input 1: VH Number */}
                <div className="components-form-group">
                  <label className="components-form-label">
                    <Hash size={16} color="#0284c7" />
                    Enter VH Number *
                  </label>
                  <div className="components-input-wrap">
                    <Hash size={18} className="components-input-icon" />
                    <input 
                      type="text" 
                      className="components-input"
                      placeholder="e.g. VH10293 or VH-2024"
                      value={vhNumber}
                      onChange={(e) => setVhNumber(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Input 2: Permanent Pass Key */}
                <div className="components-form-group">
                  <label className="components-form-label">
                    <KeyRound size={16} color="#0d9488" />
                    Enter Pass Key *
                  </label>
                  <div className="components-input-wrap">
                    <KeyRound size={18} className="components-input-icon" />
                    <input 
                      type={showPasskey ? "text" : "password"} 
                      className="components-input"
                      placeholder="Enter the permanent pass key"
                      value={passkey}
                      onChange={(e) => setPasskey(e.target.value)}
                      required
                    />
                    <button 
                      type="button" 
                      className="components-eye-btn"
                      onClick={() => setShowPasskey(!showPasskey)}
                      title={showPasskey ? "Hide pass key" : "Show pass key"}
                    >
                      {showPasskey ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginTop: '6px' }}>
                    🔒 Permanent pass key: <code>IDEALAB</code>
                  </span>
                </div>

                {/* Submit Button */}
                <button 
                  type="submit" 
                  className="components-submit-btn"
                  disabled={loading}
                >
                  <ShieldCheck size={18} />
                  {loading ? "Verifying..." : "Submit & Access Components"}
                </button>
              </form>
            </div>
          ) : (
            /* ── Step 2: Available Components List (NO ROOM OR CUPBOARD NUMBERS) ── */
            <div>
              {/* User Session Bar & Search */}
              <div className="components-view-top">
                <div className="components-user-badge">
                  <div className="components-avatar-circle">
                    {(userData?.student_name || userData?.vh_number || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.95rem' }}>
                        {userData?.student_name || userData?.vh_number}
                      </span>
                      <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: '#e0f2fe', color: '#0369a1', fontWeight: 700 }}>
                        {userData?.vh_number}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.775rem', color: showLocations ? '#b45309' : '#16a34a', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                      <CheckCircle2 size={12} /> {showLocations ? "Storage Locations Unlocked (Room & Cupboard)" : "Logged & Authorized"}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {/* Search */}
                  <div className="components-search-box">
                    <Search size={16} color="#64748b" />
                    <input 
                      type="text" 
                      className="components-search-input"
                      placeholder="Search components..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  {/* Lock/Exit Session */}
                  <button
                    onClick={handleLogoutSession}
                    title="Lock Session"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      color: '#64748b',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    <LogOut size={14} />
                    <span>Lock</span>
                  </button>
                </div>
              </div>

              {/* Sub-header info */}
              <div style={{ 
                marginBottom: '16px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                padding: '8px 12px',
                background: '#f8fafc',
                borderRadius: '8px',
                fontSize: '0.825rem',
                color: '#64748b'
              }}>
                <span>Available Lab Hardware & Components (<strong>{filteredComponents.length}</strong>)</span>
                <span style={{ color: showLocations ? '#b45309' : '#059669', fontWeight: 600 }}>
                  {showLocations ? "Room & Cupboard Locations Revealed" : "Active in AICTE IDEA Lab"}
                </span>
              </div>

              {/* Components Cards Grid */}
              {filteredComponents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px 20px', color: '#94a3b8' }}>
                  <Package size={44} style={{ marginBottom: '10px', opacity: 0.6 }} />
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '1rem', color: '#475569' }}>No components found</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem' }}>No components match your search term.</p>
                </div>
              ) : (
                <div className="components-grid">
                  {filteredComponents.map((comp) => (
                    <div key={comp.id} className="component-card-item">
                      <div className="component-card-icon-title">
                        <div className="component-item-icon-box">
                          <Package size={20} />
                        </div>
                        <h4 className="component-item-name">{comp.component_name}</h4>
                      </div>

                      {/* Storage Locations: Only shown when privileged passkey (IDEALAB!@#) is entered */}
                      {showLocations && (comp.room_number || comp.cupboard_number) && (
                        <div style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                          margin: '8px 0 12px 0',
                          padding: '8px 10px',
                          background: '#f8fafc',
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0',
                          fontSize: '0.8rem'
                        }}>
                          {comp.room_number && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#166534', fontWeight: 600 }}>
                              <DoorOpen size={13} color="#16a34a" />
                              <span>Room: {comp.room_number}</span>
                            </div>
                          )}
                          {comp.cupboard_number && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#92400e', fontWeight: 600 }}>
                              <Archive size={13} color="#d97706" />
                              <span>Cupboard: {comp.cupboard_number}</span>
                            </div>
                          )}
                        </div>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                        <span className="component-availability-tag" style={
                          comp.quantity !== undefined && Number(comp.quantity) <= 0
                            ? { backgroundColor: '#fee2e2', color: '#dc2626' }
                            : {}
                        }>
                          <CheckCircle2 size={12} />
                          {comp.quantity !== undefined && Number(comp.quantity) <= 0
                            ? "Out of Stock"
                            : comp.quantity !== undefined
                            ? `In Stock (${comp.quantity})`
                            : "Available"}
                        </span>

                        {comp.quantity !== undefined && Number(comp.quantity) > 0 && (
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0369a1', background: '#e0f2fe', padding: '2px 8px', borderRadius: '4px' }}>
                            Qty: {comp.quantity}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

