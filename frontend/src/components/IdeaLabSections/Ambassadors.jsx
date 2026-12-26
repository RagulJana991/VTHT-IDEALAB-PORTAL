import React, { useState, useEffect, useMemo } from 'react';
import { GraduationCap, Mail, Search, Award, Sparkles, School, RefreshCw } from 'lucide-react';
import API_BASE_URL, { VERIFY_BASE_URL } from '../../config/api';
import './Ambassadors.css';

export default function Ambassadors() {
  const [ambassadors, setAmbassadors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');

  const getMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${VERIFY_BASE_URL}${url}`;
  };

  // Fetch live ambassadors from backend API
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/ambassadors/list.php?t=${Date.now()}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.status === 'success' && Array.isArray(data.data)) {
          setAmbassadors(data.data);
        }
      })
      .catch(err => {
        console.log('Ambassadors fetch error:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  // Extract unique departments for filter dropdown
  const departments = useMemo(() => {
    const list = Array.from(new Set(ambassadors.map(a => a.dept).filter(Boolean)));
    return ['ALL', ...list];
  }, [ambassadors]);

  // Filter ambassadors by search query and department
  const filteredAmbassadors = useMemo(() => {
    return ambassadors.filter(ambassador => {
      const domains = Array.isArray(ambassador.domains) ? ambassador.domains : [];
      const matchesSearch =
        ambassador.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ambassador.dept?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ambassador.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        domains.some(d => d.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesDept = selectedDept === 'ALL' || ambassador.dept === selectedDept;

      return matchesSearch && matchesDept;
    });
  }, [ambassadors, searchTerm, selectedDept]);

  // Helper to extract initials for fallback avatar
  const getInitials = (name) => {
    if (!name) return 'AM';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <div className="ambassadors-wrapper">
      {/* Hero Banner */}
      <div className="ambassadors-hero">
        <div className="ambassadors-hero-content">
          <h1 className="ambassadors-title">AMBASSADORS</h1>
          <p className="ambassadors-subtitle">
            Meet the passionate student ambassadors, innovators, and changemakers driving the spirit of hands-on creativity and technology across the AICTE IDEA Lab ecosystem.
          </p>
        </div>
        <div className="ambassadors-gold-divider"></div>
      </div>

      {/* Main Content Area */}
      <div className="ambassadors-container">
        {/* Search & Filter Controls */}
        <div className="ambassadors-controls">
          <div className="ambassadors-search-box">
            <Search size={18} className="ambassadors-control-icon" />
            <input
              type="text"
              placeholder="Search by name, department, or skill..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="ambassadors-filter-box">
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              <option value="ALL">All Departments</option>
              {departments
                .filter(d => d !== 'ALL')
                .map(dept => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Content State: Loading, Grid, or Empty */}
        {loading ? (
          <div className="ambassadors-empty-state">
            <RefreshCw size={36} className="animate-spin" color="#2563EB" style={{ margin: '0 auto 12px' }} />
            <h3>Loading Ambassadors...</h3>
          </div>
        ) : filteredAmbassadors.length > 0 ? (
          <div className="ambassadors-grid">
            {filteredAmbassadors.map((ambassador) => {
              const photoSrc = ambassador.image_url ? getMediaUrl(ambassador.image_url) : null;
              const domains = Array.isArray(ambassador.domains) ? ambassador.domains : [];

              return (
                <div key={ambassador.id} className="ambassador-card">
                  {/* Dedicated Large Portrait Photo Header */}
                  <div className="ambassador-card-photo-wrapper">
                    {photoSrc ? (
                      <>
                        <img
                          src={photoSrc}
                          alt={ambassador.name}
                          className="ambassador-card-photo"
                        />
                        <div className="ambassador-photo-overlay" />
                      </>
                    ) : (
                      <div className="ambassador-photo-fallback">
                        <div className="fallback-initials-bubble">
                          {getInitials(ambassador.name)}
                        </div>
                      </div>
                    )}

                    <div className="ambassador-card-badge">
                      <Sparkles size={13} />
                      <span>{ambassador.role}</span>
                    </div>
                  </div>

                  {/* Gold divider bar */}
                  <div className="ambassador-card-gold-bar" />

                  {/* Card Body */}
                  <div className="ambassador-card-body">
                    <h3 className="ambassador-name">{ambassador.name}</h3>
                    <div className="ambassador-role-title">{ambassador.year}</div>

                    <div className="ambassador-meta-list">
                      <div className="ambassador-meta-item">
                        <GraduationCap size={16} className="ambassador-meta-icon" />
                        <span>{ambassador.dept}</span>
                      </div>
                      <div className="ambassador-meta-item">
                        <School size={16} className="ambassador-meta-icon" />
                        <span>{ambassador.college}</span>
                      </div>
                      {ambassador.email && (
                        <div className="ambassador-meta-item">
                          <Mail size={16} className="ambassador-meta-icon" />
                          <span>{ambassador.email}</span>
                        </div>
                      )}
                    </div>

                    <div className="ambassador-tags">
                      {domains.map((tag, i) => (
                        <span key={i} className="ambassador-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="ambassadors-empty-state">
            <Award size={48} color="#D4AF37" style={{ marginBottom: 12 }} />
            <h3>No ambassadors found</h3>
            <p>Try adjusting your search criteria or filter to find ambassadors.</p>
          </div>
        )}
      </div>
    </div>
  );
}
