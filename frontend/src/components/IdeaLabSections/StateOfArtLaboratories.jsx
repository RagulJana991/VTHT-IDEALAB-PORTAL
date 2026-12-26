import React, { useState, useEffect } from 'react';
import LaboratoryModal from './LaboratoryModal';
import API_BASE_URL, { VERIFY_BASE_URL } from '../../config/api';
import './StateOfArtLaboratories.css';

/* ── Lucide icons ── */
import {
  PlaneTakeoff,
  Glasses,
  Printer,
  Zap,
  Bot,
  Wifi,
  Brain,
  CircuitBoard,
  RadioTower,
  ChartLine,
  Lightbulb,
  Layers,
  Cpu,
  Cog,
  Atom,
  FlaskConical,
} from 'lucide-react';

/* ══════════════════════════════════════════════════════════
   LAB ICON REGISTRY
   Maps lab_name → { Icon, gradient, glow, shadow }
   ══════════════════════════════════════════════════════════ */
const LAB_ICONS = {
  /* 1 — UAV */
  'Unmanned Aerial Vehicle (UAV) Lab': {
    Icon: PlaneTakeoff,
    gradient: 'linear-gradient(135deg,#2563EB,#06B6D4)',
    glow: 'rgba(37,99,235,0.45)',
    shadow: '0 8px 24px rgba(37,99,235,0.35)',
  },
  'Unmanned Aerial Vehicle Lab': {
    Icon: PlaneTakeoff,
    gradient: 'linear-gradient(135deg,#2563EB,#06B6D4)',
    glow: 'rgba(37,99,235,0.45)',
    shadow: '0 8px 24px rgba(37,99,235,0.35)',
  },

  /* 2 — Immersive / XR */
  'Immersive Technologies Lab': {
    Icon: Glasses,
    gradient: 'linear-gradient(135deg,#7C3AED,#EC4899)',
    glow: 'rgba(168,85,247,0.45)',
    shadow: '0 8px 24px rgba(168,85,247,0.35)',
  },

  /* 3 — Additive Manufacturing */
  'Additive Manufacturing Lab': {
    Icon: Printer,
    gradient: 'linear-gradient(135deg,#F97316,#EF4444)',
    glow: 'rgba(249,115,22,0.45)',
    shadow: '0 8px 24px rgba(249,115,22,0.35)',
  },

  /* 4 — Laser */
  'Laser Technology Lab': {
    Icon: Zap,
    gradient: 'linear-gradient(135deg,#EC4899,#A855F7)',
    glow: 'rgba(236,72,153,0.45)',
    shadow: '0 8px 24px rgba(236,72,153,0.35)',
  },

  /* 5 — IoT */
  'Internet of Things (IoT) Lab': {
    Icon: Wifi,
    gradient: 'linear-gradient(135deg,#0EA5E9,#6366F1)',
    glow: 'rgba(14,165,233,0.45)',
    shadow: '0 8px 24px rgba(14,165,233,0.35)',
  },

  /* 6 — PCB Design */
  'PCB Design Lab': {
    Icon: CircuitBoard,
    gradient: 'linear-gradient(135deg,#14B8A6,#06B6D4)',
    glow: 'rgba(20,184,166,0.45)',
    shadow: '0 8px 24px rgba(20,184,166,0.35)',
  },

  /* 7 — Robotics */
  'Robotics Lab': {
    Icon: Bot,
    gradient: 'linear-gradient(135deg,#10B981,#14B8A6)',
    glow: 'rgba(16,185,129,0.45)',
    shadow: '0 8px 24px rgba(16,185,129,0.35)',
  },

  /* 8 — Artificial Intelligence */
  'Artificial Intelligence Lab': {
    Icon: Brain,
    gradient: 'linear-gradient(135deg,#8B5CF6,#EC4899)',
    glow: 'rgba(139,92,246,0.45)',
    shadow: '0 8px 24px rgba(139,92,246,0.35)',
  },

  /* 9 — Antenna Design */
  'Antenna Design Lab': {
    Icon: RadioTower,
    gradient: 'linear-gradient(135deg,#0EA5E9,#3B82F6)',
    glow: 'rgba(14,165,233,0.45)',
    shadow: '0 8px 24px rgba(59,130,246,0.35)',
  },

  /* 10 — Arduino */
  'Arduino Lab': {
    Icon: Cpu,
    gradient: 'linear-gradient(135deg,#F97316,#FBBF24)',
    glow: 'rgba(249,115,22,0.45)',
    shadow: '0 8px 24px rgba(249,115,22,0.35)',
  },

  /* 11 — MATLAB / Simulink */
  'MATLAB / SIMULINK Lab': {
    Icon: ChartLine,
    gradient: 'linear-gradient(135deg,#F59E0B,#F97316)',
    glow: 'rgba(245,158,11,0.45)',
    shadow: '0 8px 24px rgba(245,158,11,0.35)',
  },

  /* 12 — Edge AI */
  'Edge AI Lab': {
    Icon: Layers,
    gradient: 'linear-gradient(135deg,#6366F1,#A855F7)',
    glow: 'rgba(99,102,241,0.45)',
    shadow: '0 8px 24px rgba(99,102,241,0.35)',
  },

  /* 13 — Advanced Manufacturing */
  'Advanced Manufacturing Lab': {
    Icon: Cog,
    gradient: 'linear-gradient(135deg,#059669,#10B981)',
    glow: 'rgba(5,150,105,0.45)',
    shadow: '0 8px 24px rgba(5,150,105,0.35)',
  },

  /* 14 — Design Thinking */
  'Design Thinking Lab': {
    Icon: Lightbulb,
    gradient: 'linear-gradient(135deg,#FBBF24,#F97316)',
    glow: 'rgba(251,191,36,0.45)',
    shadow: '0 8px 24px rgba(251,191,36,0.35)',
  },

  /* 15 — Simulation */
  'Simulation Lab': {
    Icon: Atom,
    gradient: 'linear-gradient(135deg,#2563EB,#7C3AED)',
    glow: 'rgba(37,99,235,0.45)',
    shadow: '0 8px 24px rgba(124,58,237,0.35)',
  },
};

/* ── Per-category glow for card hover ── */
const CATEGORY_GLOW = {
  'Aerospace & Robotics':               'rgba(59,130,246,0.28)',
  'Extended Reality (XR)':              'rgba(168,85,247,0.28)',
  'AI & Machine Learning':              'rgba(236,72,153,0.28)',
  'Robotics & Automation':              'rgba(16,185,129,0.28)',
  '3D Printing & Fabrication':          'rgba(249,115,22,0.28)',
  'Precision Fabrication':              'rgba(239,68,68,0.28)',
  'Embedded Systems & IoT':             'rgba(20,184,166,0.28)',
  'Electronics & Circuit Design':       'rgba(99,102,241,0.28)',
  'RF & Wireless Communication':        'rgba(234,179,8,0.28)',
  'Microcontroller & Prototyping':      'rgba(249,115,22,0.28)',
  'Simulation & Computation':           'rgba(59,130,246,0.28)',
  'Edge Computing & TinyML':            'rgba(168,85,247,0.28)',
  'Smart Manufacturing & Industry 4.0': 'rgba(16,185,129,0.28)',
  'Innovation & Ideation':              'rgba(236,72,153,0.28)',
  'CAE & Engineering Simulation':       'rgba(59,130,246,0.28)',
};

function getGlow(category) {
  return CATEGORY_GLOW[category] || 'rgba(168,85,247,0.22)';
}

/* ── Fallback icon (if lab name not matched) ── */
function FallbackIcon() {
  return <FlaskConical size={26} color="#fff" strokeWidth={1.8} />;
}

/* ── Lab Icon Component ── */
function LabIcon({ labName, size = 26 }) {
  const config = LAB_ICONS[labName];
  if (!config) {
    return (
      <div
        className="lab-icon-container"
        style={{
          background: 'linear-gradient(135deg,#6366F1,#A855F7)',
          boxShadow: '0 8px 24px rgba(99,102,241,0.35)',
        }}
      >
        <FallbackIcon />
      </div>
    );
  }
  const { Icon, gradient, shadow } = config;
  return (
    <div
      className="lab-icon-container"
      style={{ background: gradient, boxShadow: shadow }}
    >
      <Icon size={size} color="#ffffff" strokeWidth={1.75} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════════════════════════ */
export default function StateOfArtLaboratories() {
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLab, setSelectedLab] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  useEffect(() => {
    const fetchLabs = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/lab/available_labs.php`);
        const result = await response.json();

        if (result.status === 'success' && result.data) {
          const normalized = result.data.map(lab => ({
            ...lab,
            lab_name: lab.lab_name || lab.name,
            capacity: lab.capacity || lab.total || 0,
          }));
          setLabs(normalized);
        } else {
          setError(result.message || 'Failed to fetch laboratories');
        }
      } catch (err) {
        setError('Error connecting to the server');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLabs();
  }, []);

  return (
    <div className="section-container" id="laboratories-section">

      {/* ── Section Header ── */}
      <div className="labs-section-header">
        <h3 className="labs-main-title">
          State-of-the-Art Laboratories
        </h3>
        <div className="labs-title-accent" />
        <p className="labs-subtitle">
          Explore industry-grade facilities designed for innovation, research,
          prototyping, and real-world engineering excellence.
        </p>
      </div>

      {/* ── States ── */}
      {loading ? (
        <div className="labs-loading-container">
          <div className="labs-spinner" />
          <p style={{ color: '#64748b', fontWeight: 600, margin: 0 }}>
            Loading premium laboratories…
          </p>
        </div>
      ) : error ? (
        <div className="labs-error-container">
          <p style={{ color: '#ef4444', margin: 0 }}>{error}</p>
        </div>
      ) : (
        <div className="lab-showcase-grid">
          {labs.map((lab, index) => {
            const glowColor = getGlow(lab.lab_category);
            const isHovered = hoveredIndex === index;

            return (
              <div
                key={index}
                className="lab-showcase-card"
                style={{
                  animationDelay: `${index * 0.07}s`,
                  boxShadow: isHovered
                    ? `0 30px 60px rgba(0,0,0,0.14), 0 0 0 1.5px ${glowColor}, 0 0 40px ${glowColor}, inset 0 1px 0 rgba(255,255,255,0.9)`
                    : undefined,
                }}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => setSelectedLab(lab)}
              >
                {/* ── Hero Image ── */}
                <div className="lab-card-image-wrapper">
                  {lab.lab_cover_image ? (
                    <img
                      src={lab.lab_cover_image.startsWith('/uploads/') ? `${API_BASE_URL}${lab.lab_cover_image}` : `${VERIFY_BASE_URL}${lab.lab_cover_image}`}
                      alt={lab.lab_name}
                      className="lab-card-image"
                    />
                  ) : (
                    <div className="lab-card-placeholder">
                      <LabIcon labName={lab.lab_name} size={48} />
                    </div>
                  )}

                  {/* Explore overlay */}
                  <div className="lab-card-overlay">
                    <span className="explore-btn">
                      Explore Laboratory
                      <em className="explore-btn-arrow">→</em>
                    </span>
                  </div>

                  {/* Category badge */}
                  <div className="lab-category-badge">
                    {lab.lab_category || 'Laboratory'}
                  </div>
                </div>

                {/* ── Card Body ── */}
                <div className="lab-card-content">
                  <div className="lab-card-header">

                    {/* ── Premium Icon ── */}
                    <LabIcon labName={lab.lab_name} size={24} />

                    <h4 className="lab-card-title">{lab.lab_name}</h4>
                  </div>

                  <p className="lab-card-description">
                    {lab.lab_description || 'Details coming soon.'}
                  </p>

                  {/* ── Metric Pills ── */}
                  <div className="lab-card-footer">
                    <div className="lab-stat">
                      <i className="fas fa-users" />
                      <span>{lab.capacity || 0} Seats</span>
                    </div>
                    <div className="lab-stat">
                      <i className="fas fa-microchip" />
                      <span>{lab.equipment_count || 0} Equipment</span>
                    </div>
                    {lab.geotag_count > 0 && (
                      <div className="lab-stat geotag-lab-card-stat" title={`${lab.geotag_count} Geo-Tagged Field Photos`}>
                        <i className="fas fa-map-marker-alt" style={{ color: '#10b981' }} />
                        <span style={{ color: '#047857', fontWeight: 700 }}>{lab.geotag_count} Geo {lab.geotag_count === 1 ? 'Photo' : 'Photos'}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Modal ── */}
      {selectedLab && (
        <LaboratoryModal
          lab={selectedLab}
          onClose={() => setSelectedLab(null)}
        />
      )}
    </div>
  );
}
