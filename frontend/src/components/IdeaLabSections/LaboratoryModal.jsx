import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { VERIFY_BASE_URL } from '../../config/api';
import API_BASE_URL from '../../config/api';
import EquipmentViewerModal from './EquipmentViewerModal';
import wiproPrinterImg from '../../assets/forgeneral/wipro_3d_f300_2.png';
import scannerImg from '../../assets/forgeneral/matter_and_form_three.png';
import bambuPrinterImg from '../../assets/forgeneral/bambu_lab_a1_combo.jpg';
import {
  Users,
  Box,
  Shield,
  Award,
  Info,
  Image as ImageIcon,
  X,
  ClipboardList,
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
  Navigation,
  Database,
  Eye,
  Hammer,
  Sliders,
  Radio,
  FileCode,
  Gauge,
  Activity,
  Workflow,
  Wrench,
  BookOpen,
  Target,
  Tv,
  HelpCircle,
  MapPin,
  Compass,
  ExternalLink,
  Calendar,
  CheckCircle2,
  Maximize2
} from 'lucide-react';

/* ── Lab Icon Registry for Hero ── */
const LAB_ICONS = {
  'Unmanned Aerial Vehicle Lab': {
    Icon: PlaneTakeoff,
    gradient: 'linear-gradient(135deg,#2563EB,#06B6D4)',
    shadow: '0 8px 24px rgba(37,99,235,0.35)',
  },
  'Unmanned Aerial Vehicle (UAV) Lab': {
    Icon: PlaneTakeoff,
    gradient: 'linear-gradient(135deg,#2563EB,#06B6D4)',
    shadow: '0 8px 24px rgba(37,99,235,0.35)',
  },
  'Immersive Technologies Lab': {
    Icon: Glasses,
    gradient: 'linear-gradient(135deg,#7C3AED,#EC4899)',
    shadow: '0 8px 24px rgba(168,85,247,0.35)',
  },
  'Additive Manufacturing Lab': {
    Icon: Printer,
    gradient: 'linear-gradient(135deg,#F97316,#EF4444)',
    shadow: '0 8px 24px rgba(249,115,22,0.35)',
  },
  'Laser Technology Lab': {
    Icon: Zap,
    gradient: 'linear-gradient(135deg,#EC4899,#A855F7)',
    shadow: '0 8px 24px rgba(236,72,153,0.35)',
  },
  'Internet of Things (IoT) Lab': {
    Icon: Wifi,
    gradient: 'linear-gradient(135deg,#0EA5E9,#6366F1)',
    shadow: '0 8px 24px rgba(14,165,233,0.35)',
  },
  'PCB Design Lab': {
    Icon: CircuitBoard,
    gradient: 'linear-gradient(135deg,#14B8A6,#06B6D4)',
    shadow: '0 8px 24px rgba(20,184,166,0.35)',
  },
  'Robotics Lab': {
    Icon: Bot,
    gradient: 'linear-gradient(135deg,#10B981,#14B8A6)',
    shadow: '0 8px 24px rgba(16,185,129,0.35)',
  },
  'Artificial Intelligence Lab': {
    Icon: Brain,
    gradient: 'linear-gradient(135deg,#8B5CF6,#EC4899)',
    shadow: '0 8px 24px rgba(139,92,246,0.35)',
  },
  'Antenna Design Lab': {
    Icon: RadioTower,
    gradient: 'linear-gradient(135deg,#0EA5E9,#3B82F6)',
    shadow: '0 8px 24px rgba(59,130,246,0.35)',
  },
  'Arduino Lab': {
    Icon: Cpu,
    gradient: 'linear-gradient(135deg,#F97316,#FBBF24)',
    shadow: '0 8px 24px rgba(249,115,22,0.35)',
  },
  'MATLAB / SIMULINK Lab': {
    Icon: ChartLine,
    gradient: 'linear-gradient(135deg,#F59E0B,#F97316)',
    shadow: '0 8px 24px rgba(245,158,11,0.35)',
  },
  'Edge AI Lab': {
    Icon: Layers,
    gradient: 'linear-gradient(135deg,#6366F1,#A855F7)',
    shadow: '0 8px 24px rgba(99,102,241,0.35)',
  },
  'Advanced Manufacturing Lab': {
    Icon: Cog,
    gradient: 'linear-gradient(135deg,#059669,#10B981)',
    shadow: '0 8px 24px rgba(5,150,105,0.35)',
  },
  'Design Thinking Lab': {
    Icon: Lightbulb,
    gradient: 'linear-gradient(135deg,#FBBF24,#F97316)',
    shadow: '0 8px 24px rgba(251,191,36,0.35)',
  },
  'Simulation Lab': {
    Icon: Atom,
    gradient: 'linear-gradient(135deg,#2563EB,#7C3AED)',
    shadow: '0 8px 24px rgba(124,58,237,0.35)',
  },
};

/* ── Dynamic Highlights Registry ── */
const LAB_HIGHLIGHTS = {
  'Unmanned Aerial Vehicle Lab': [
    { title: 'Drone Assembly', desc: 'Hands-on building & prototyping', icon: PlaneTakeoff },
    { title: 'Flight Control', desc: 'Programming & calibration', icon: Cpu },
    { title: 'Autonomous Systems', desc: 'Navigation & mission planning', icon: Navigation },
    { title: 'Data Acquisition', desc: 'Aerial data collection & analytics', icon: Database }
  ],
  'Unmanned Aerial Vehicle (UAV) Lab': [
    { title: 'Drone Assembly', desc: 'Hands-on building & prototyping', icon: PlaneTakeoff },
    { title: 'Flight Control', desc: 'Programming & calibration', icon: Cpu },
    { title: 'Autonomous Systems', desc: 'Navigation & mission planning', icon: Navigation },
    { title: 'Data Acquisition', desc: 'Aerial data collection & analytics', icon: Database }
  ],
  'Immersive Technologies Lab': [
    { title: 'XR Development', desc: 'Unity & Unreal Engine workflows', icon: Glasses },
    { title: '3D Environments', desc: 'Virtual spatial mapping & assets', icon: Layers },
    { title: 'Haptic Integration', desc: 'Sensory feedback systems', icon: Activity },
    { title: 'Spatial Tracking', desc: 'Real-time interactive movement', icon: Tv }
  ],
  'Additive Manufacturing Lab': [
    { title: '3D Printing', desc: 'SLA, FDM, and SLS fabrication', icon: Printer },
    { title: 'CAD Modeling', desc: 'Precision parametric part design', icon: Hammer },
    { title: 'Material Processing', desc: 'Slicing & post-treatment tuning', icon: Sliders },
    { title: 'Quality Inspection', desc: 'Dimensional accuracy validation', icon: Shield }
  ],
  'Laser Technology Lab': [
    { title: 'Precision Cutting', desc: 'High-accuracy material cutting', icon: Zap },
    { title: 'Optical Alignment', desc: 'Fiber lasers & lens calibrations', icon: Eye },
    { title: 'Material Safety', desc: 'Class 4 laser safety protocols', icon: Shield },
    { title: 'Engraving & Etching', desc: 'Micro-surface marking technology', icon: Wrench }
  ],
  'Internet of Things (IoT) Lab': [
    { title: 'Sensor Networks', desc: 'Multi-node data capture systems', icon: Wifi },
    { title: 'Cloud Connectivity', desc: 'MQTT, HTTP & WebSocket protocols', icon: RadioTower },
    { title: 'Smart Automation', desc: 'Microcontroller-actuator setups', icon: Bot },
    { title: 'Power Management', desc: 'Low-power sleep state engineering', icon: Gauge }
  ],
  'PCB Design Lab': [
    { title: 'Schematic Capture', desc: 'Professional circuit board design', icon: CircuitBoard },
    { title: 'Board Routing', desc: 'Multi-layer track impedance checks', icon: Activity },
    { title: 'Isolation Milling', desc: 'Chemical-free PCB prototyping', icon: Wrench },
    { title: 'SMT Assembly', desc: 'Reflow oven & precise hand soldering', icon: Sliders }
  ],
  'Robotics Lab': [
    { title: 'Kinematics & Control', desc: 'Robotic arm path programming', icon: Bot },
    { title: 'ROS Integration', desc: 'Robot Operating System setups', icon: Cpu },
    { title: 'Industrial Cobots', desc: 'Collaborative assembly workflows', icon: Cog },
    { title: 'Actuator Tuning', desc: 'Servo, stepper & brushless calibration', icon: Gauge }
  ],
  'Artificial Intelligence Lab': [
    { title: 'Deep Learning', desc: 'CNN, RNN & Transformer models', icon: Brain },
    { title: 'Computer Vision', desc: 'Real-time object detection & tracking', icon: Eye },
    { title: 'Natural Language', desc: 'Text classification & tokenization', icon: BookOpen },
    { title: 'Model Training', desc: 'High-performance GPU computations', icon: Database }
  ],
  'Antenna Design Lab': [
    { title: 'RF Simulation', desc: 'HFSS & CST electromagnetic designs', icon: Radio },
    { title: 'Anechoic Testing', desc: 'S-parameter & radiation measurement', icon: RadioTower },
    { title: 'Impedance Tuning', desc: 'Smith chart matching & feeds', icon: Sliders },
    { title: '5G/MIMO Arrays', desc: 'Next-gen array antenna development', icon: Wifi }
  ],
  'Arduino Lab': [
    { title: 'C/C++ Firmware', desc: 'Register-level firmware coding', icon: FileCode },
    { title: 'Sensor Interfaces', desc: 'Analog, digital, I2C, SPI setups', icon: CircuitBoard },
    { title: 'Rapid Prototyping', desc: 'Hardware-in-the-loop debugging', icon: Wrench },
    { title: 'Edge TinyML', desc: 'Embedded classification intelligence', icon: Cpu }
  ],
  'MATLAB / SIMULINK Lab': [
    { title: 'Control Design', desc: 'Feedback loops & frequency analyses', icon: Gauge },
    { title: 'DSP Analysis', desc: 'Digital filters & Fourier transforms', icon: ChartLine },
    { title: 'HIL Simulation', desc: 'Real-time dynamic verification', icon: Workflow },
    { title: 'Physical Modeling', desc: 'Multi-domain physical simulations', icon: Atom }
  ],
  'Edge AI Lab': [
    { title: 'Jetson Operations', desc: 'TensorRT model acceleration', icon: Cpu },
    { title: 'Model Quantization', desc: 'Optimizing models for edge cores', icon: Sliders },
    { title: 'Video Pipelines', desc: 'DeepStream computer vision streams', icon: Tv },
    { title: 'Coral TPU Workflows', desc: 'Edge TPU compilation & execution', icon: Brain }
  ],
  'Advanced Manufacturing Lab': [
    { title: 'CNC Operations', desc: 'G-code setup & precise milling path', icon: Wrench },
    { title: 'PLC Automation', desc: 'Ladder logic programming & testing', icon: Workflow },
    { title: 'Cobots & CAM', desc: 'Automated manufacturing lines design', icon: Bot },
    { title: 'SCADA Systems', desc: 'Supervisory process visualizations', icon: Gauge }
  ],
  'Design Thinking Lab': [
    { title: 'Ideation Sprints', desc: 'Structured creative design templates', icon: Lightbulb },
    { title: 'Persona Mapping', desc: 'Empathy maps & customer journeys', icon: Users },
    { title: 'Rapid Mockups', desc: 'Physical prototyping & wireframing', icon: Hammer },
    { title: 'Usability Testing', desc: 'Iterative feedback cycles & fixes', icon: Target }
  ],
  'Simulation Lab': [
    { title: 'FEA Structural', desc: 'Stress, strain, and load computations', icon: Atom },
    { title: 'CFD Aerodynamics', desc: 'Fluid flow velocity & thermal checks', icon: Activity },
    { title: 'Multiphysics', desc: 'Coupled physical thermal structures', icon: Layers },
    { title: 'Virtual Validation', desc: 'Pre-fabrication failure testings', icon: Target }
  ],
};

const DEFAULT_HIGHLIGHTS = [
  { title: 'Technical Innovation', desc: 'Fostering industrial problem-solving', icon: Lightbulb },
  { title: 'Hands-on Learning', desc: 'Bridging logic with physical applications', icon: Wrench },
  { title: 'Research Projects', desc: 'Developing industry-grade solutions', icon: Workflow },
  { title: 'Expert Guidance', desc: 'Mentorship by certified faculty members', icon: Users }
];

const LAB_EQUIPMENT_DATA = {
  'Additive Manufacturing Lab': [
    {
      equipment_name: 'Wipro 3D F300-2 Industrial 3D Printer',
      equipment_image: wiproPrinterImg,
      equipment_description: 'Industrial FFF Technology with a large build volume, high-speed printing, and engineering material support. High precision and accuracy makes it ideal for prototyping, research, and product development.',
      equipment_specifications: '• Build Volume: 300 × 300 × 300 mm (approx. 11.8 × 11.8 × 11.8 in)\n• Print Head: Dual nozzle (in-situ lifting mechanism) with E3D V6 Hotend\n• Nozzle Temperature: Up to 310°C\n• Layer Resolution: 100 - 400 microns\n• Print Speed: Up to 200 mm/s (Travel Speed)\n• Bed Leveling: Automatic Kinematic 3-Point with Mesh Levelling System\n• Build Plate: Heated aluminum base with PEI-coated flexible spring steel\n• Material Support: PLA, ABS, ASA, PET-G, Nylon, Nylon-CF, TPU, TPE, PVA, metal-infused (like 316, 17-4PH)\n• Filament Management: Inbuilt dispensing unit with smart runout sensor and humidity monitoring\n• Connectivity & UI: Wi-Fi, Ethernet, USB; Quad-Core Cortex-A72, 7-inch Capacitive Touch Screen\n• Safety & Environment: Dual air-filtration system; enclosed, temperature-monitored chamber\n• Power Consumption: Maximum 850W'
    },
    {
      equipment_name: 'Matter and Form THREE – Professional 3D Scanner',
      equipment_image: scannerImg,
      equipment_description: 'Professional-grade 3D scanner designed for 3D printing, CAD modeling, reverse engineering, and research. Features a high-resolution 13 MP dual camera system and browser-based operation.',
      equipment_specifications: '• Technology: Stereo camera structured light (focusable) with proprietary ChromaSpec™ full-spectrum visible light color capture\n• Accuracy: Up to 33 μm (at 220 mm distance)\n• Resolution: 37 μm (at 220 mm distance) to 114 μm (at 700 mm)\n• Scanning Range: 20 cm to 100 cm\n• Scan / Process Speed: 4 seconds to capture; 10-15 seconds to process\n• Computing Hardware: Quad-core 64-bit SoC 1.5GHz with integrated GPU\n• Storage & Memory: 4 GB RAM, 16 GB internal storage\n• Output Formats: OBJ, PLY, XYZ, GLTF, DAE, STL, FBX\n• Connectivity: Wi-Fi, Gigabit Ethernet, built-in Hotspot\n• Software: Standalone, embedded web server Matter and Form'
    },
    {
      equipment_name: 'Bambu Lab A1 Combo 3D Printer',
      equipment_image: bambuPrinterImg,
      equipment_description: 'High-speed desktop 3D printer supporting multi-color printing (via AMS Lite), fully automatic calibration, and quiet operation (<48 dB). Features a 256 × 256 × 256 mm build volume.',
      equipment_specifications: '• Build Volume: 256 × 256 × 256 mm³\n• Multi-Color Capability: Up to 4 colors using the included AMS lite system\n• Max Toolhead Speed: 500 mm/s\n• Max Extruder Temperature: 300°C\n• Calibration: Full-auto (Z-offset, bed level, vibration resonance, and nozzle pressure)\n• Built-in Camera Resolution: Up to 1080p\n• Built-in Camera Features: Low frame rate, supports time-lapse generation\n• Connectivity: Wi-Fi\n• Remote Monitoring: Supported via Bambu Handy app and Bambu Studio'
    }
  ]
};

export default function LaboratoryModal({ lab, onClose }) {
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [selectedGeotag, setSelectedGeotag] = useState(null);
  const [showAlert, setShowAlert] = useState(false);
  const [geotagPhotos, setGeotagPhotos] = useState(lab?.geotag_photos || []);

  useEffect(() => {
    if (lab) {
      if (lab.geotag_photos) {
        setGeotagPhotos(lab.geotag_photos);
      }
      if (lab.id) {
        fetch(`${API_BASE_URL}/api/lab/get_geotag_photos.php?lab_id=${lab.id}`)
          .then((res) => res.json())
          .then((data) => {
            if (data.status === 'success' && Array.isArray(data.data)) {
              setGeotagPhotos(data.data);
            }
          })
          .catch((err) => console.error('Error fetching geotag photos:', err));
      }
    }
  }, [lab]);

  const resolveImgUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    if (path.startsWith('/uploads/')) return `${API_BASE_URL}${path}`;
    return `${VERIFY_BASE_URL}${path}`;
  };

  const formatGeotagDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr.replace(' ', 'T'));
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };

  const hasCoordinates = (p) => {
    if (!p) return false;
    const lat = parseFloat(p.latitude);
    const lng = parseFloat(p.longitude);
    return !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;
  };

  if (!lab) return null;

  // Resolve Lab Equipment
  const staticEquipment = LAB_EQUIPMENT_DATA[lab.lab_name] || [];
  const equipmentList = lab.equipment && lab.equipment.length > 0 ? lab.equipment : staticEquipment;
  const equipmentCount = Math.max(lab.equipment_count || 0, equipmentList.length);

  // Resolve Lab Icon
  const iconConfig = LAB_ICONS[lab.lab_name];
  const LabIconComponent = iconConfig ? iconConfig.Icon : FlaskConical;
  const labGradient = iconConfig ? iconConfig.gradient : 'linear-gradient(135deg,#6366F1,#A855F7)';
  const labShadow = iconConfig ? iconConfig.shadow : '0 8px 24px rgba(99,102,241,0.35)';

  // Resolve Highlights
  const highlights = LAB_HIGHLIGHTS[lab.lab_name] || DEFAULT_HIGHLIGHTS;

  return (
    <div className="lab-modal-overlay" onClick={onClose}>
      <div className="lab-modal-content" onClick={(e) => e.stopPropagation()}>
        
        {/* ── Modern Circular Close Button ── */}
        <button className="lab-modal-close" onClick={onClose}>
          <X size={20} />
        </button>
        
        {/* ── Immersive Cinematic Hero ── */}
        <div className="lab-modal-hero">
          {lab.lab_cover_image ? (
            <img 
              src={lab.lab_cover_image.startsWith('/uploads/') ? `${API_BASE_URL}${lab.lab_cover_image}` : `${VERIFY_BASE_URL}${lab.lab_cover_image}`} 
              alt={lab.lab_name} 
              className="lab-modal-hero-img" 
            />
          ) : (
            <div className="lab-modal-hero-placeholder"></div>
          )}
          
          <div className="lab-modal-hero-overlay">
            <div className="lab-modal-hero-content-wrapper">
              
              {/* Left Column: Glass Icon Box */}
              <div 
                className="lab-modal-hero-icon-box"
                style={{ 
                  background: labGradient, 
                  boxShadow: `${labShadow}, inset 4px 4px 8px rgba(255, 255, 255, 0.6), inset -4px -4px 8px rgba(0, 0, 0, 0.35)` 
                }}
              >
                <LabIconComponent size={28} color="#ffffff" strokeWidth={1.8} />
              </div>

              {/* Right Column: Category & Title */}
              <div className="lab-modal-hero-text-block">
                <span className="lab-modal-category">
                  {lab.lab_category || 'Laboratory'}
                </span>
                <h2 className="lab-modal-title">{lab.lab_name}</h2>
              </div>
            </div>

            {/* Live Metrics Row */}
            <div className="lab-modal-metrics-row">
              <div className="lab-modal-metric-pill">
                <Users size={15} />
                <span>{lab.capacity || 30} Seats Capacity</span>
              </div>
              <div className="lab-modal-metric-pill">
                <Box size={15} />
                <span>{equipmentCount} Equipment</span>
              </div>
              {geotagPhotos && geotagPhotos.length > 0 && (
                <div className="lab-modal-metric-pill geotag-metric-pill">
                  <MapPin size={15} />
                  <span>{geotagPhotos.length} Geo-Tagged {geotagPhotos.length === 1 ? 'Photo' : 'Photos'}</span>
                </div>
              )}
              <div className="lab-modal-metric-pill">
                <Shield size={15} />
                <span>Advanced Research Facility</span>
              </div>
              <div className="lab-modal-metric-pill">
                <Award size={15} />
                <span>Industry Aligned Training</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Modal Grid Content ── */}
        <div className="lab-modal-body">
          
          {/* ── Dedicated Geo-Tagged Laboratory Photos Section (Below Cover Page) ── */}
          {geotagPhotos && geotagPhotos.length > 0 && (
            <div className="lab-modal-geotag-section">
              <div className="lab-body-heading">
                <div className="lab-body-heading-icon geotag-heading-icon">
                  <MapPin size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <h3 style={{ margin: 0 }}>Geo-Tagged & Laboratory Photos</h3>
                    <span className="geotag-count-pill">
                      <CheckCircle2 size={13} style={{ color: '#059669' }} />
                      {geotagPhotos.length} {geotagPhotos.length === 1 ? 'Photo' : 'Photos'}
                    </span>
                  </div>
                  <p className="geotag-section-subtitle">
                    Physical facility photographs and lab environment documentation (GPS coordinates optional)
                  </p>
                </div>
              </div>

              <div className="modal-geotag-grid">
                {geotagPhotos.map((photo, idx) => (
                  <div 
                    key={photo.id || idx} 
                    className="modal-geotag-card"
                    onClick={() => setSelectedGeotag(photo)}
                  >
                    <div className="modal-geotag-img-wrapper">
                      <img 
                        src={resolveImgUrl(photo.photo_url)} 
                        alt={photo.caption || 'Laboratory Photo'} 
                        loading="lazy"
                      />
                      <div className="geotag-hover-overlay">
                        <Maximize2 size={22} />
                        <span>View Photo Details</span>
                      </div>
                      {hasCoordinates(photo) ? (
                        <div className="geotag-verified-badge">
                          <CheckCircle2 size={12} />
                          <span>GPS Geotagged</span>
                        </div>
                      ) : (
                        <div className="geotag-verified-badge standard-photo-badge">
                          <ImageIcon size={12} />
                          <span>Lab Photo</span>
                        </div>
                      )}
                    </div>

                    <div className="modal-geotag-info">
                      {photo.caption && (
                        <h4 className="geotag-card-caption">{photo.caption}</h4>
                      )}

                      {photo.location_name && (
                        <div className="geotag-card-location" title={photo.location_name}>
                          <MapPin size={14} className="geotag-card-icon" />
                          <span>{photo.location_name}</span>
                        </div>
                      )}

                      <div className="geotag-card-meta-row" style={!hasCoordinates(photo) ? { justifyContent: 'flex-start' } : {}}>
                        {hasCoordinates(photo) && (
                          <a 
                            href={`https://www.google.com/maps?q=${photo.latitude},${photo.longitude}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="geotag-coords-link"
                            onClick={(e) => e.stopPropagation()}
                            title="Open location in Google Maps"
                          >
                            <Compass size={13} />
                            <span>{Number(photo.latitude).toFixed(4)}°, {Number(photo.longitude).toFixed(4)}°</span>
                            <ExternalLink size={11} style={{ marginLeft: '2px', opacity: 0.75 }} />
                          </a>
                        )}

                        {photo.created_at && (
                          <div className="geotag-date-pill">
                            <Calendar size={12} />
                            <span>{formatGeotagDate(photo.created_at)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Left Column: Overview Details */}
          <div className="lab-modal-info">
            <div className="lab-modal-description-section">
              <div className="lab-body-heading">
                <div className="lab-body-heading-icon">
                  <Info size={18} />
                </div>
                <h3>About this Laboratory</h3>
              </div>
              <p className="lab-modal-description-text">{lab.lab_description}</p>
            </div>
            
            {lab.research_areas && lab.research_areas.length > 0 && (
              <div className="lab-modal-research-section">
                <div className="lab-body-heading">
                  <div className="lab-body-heading-icon">
                    <Shield size={18} />
                  </div>
                  <h3>Research Areas</h3>
                </div>
                <div className="research-tags">
                  {lab.research_areas.map((area, idx) => (
                    <span key={idx} className="research-tag">{area}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Equipment Gallery */}
          <div className="lab-modal-equipment-section">
            <div className="lab-body-heading">
              <div className="lab-body-heading-icon">
                <ImageIcon size={18} />
              </div>
              <h3>Equipment Gallery</h3>
            </div>
            
            {equipmentList && equipmentList.length > 0 ? (
              <div className="modal-equipment-grid">
                {equipmentList.map((eq, idx) => (
                  <div 
                    key={idx} 
                    className="modal-equipment-card"
                    onClick={() => setSelectedEquipment(eq)}
                  >
                    <div className="modal-equipment-img-wrapper">
                      {eq.equipment_image ? (
                        <img 
                          src={eq.equipment_image.startsWith('/uploads/') ? `${API_BASE_URL}${eq.equipment_image}` : eq.equipment_image} 
                          alt={eq.equipment_name}
                        />
                      ) : (
                        <div className="equipment-image-placeholder">
                          <ImageIcon size={28} />
                        </div>
                      )}
                      <div className="equipment-hover-overlay">
                        <span>View Details</span>
                      </div>
                    </div>
                    <div className="modal-equipment-info">
                      <h4>{eq.equipment_name}</h4>
                      <button 
                        className="view-specs-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEquipment(eq);
                        }}
                      >
                        Specifications
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Custom Elegant Dotted Empty State Box */
              <div className="no-equipment-container">
                <div className="no-equipment-icon">
                  <ClipboardList size={48} strokeWidth={1.5} />
                </div>
                <p className="no-equipment-text">
                  Equipment details are currently being updated.
                </p>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px' }}>
                  Images will appear here once uploaded by the coordinator.
                </span>
              </div>
            )}
          </div>

          {/* Premium Software & Materials Section for Additive Manufacturing Lab */}
          {lab.lab_name === 'Additive Manufacturing Lab' && (
            <div className="lab-modal-description-section" style={{ marginTop: '2.5rem' }}>
              <div className="lab-body-heading">
                <div className="lab-body-heading-icon" style={{ background: 'rgba(59, 130, 246, 0.08)', borderColor: 'rgba(59, 130, 246, 0.18)', color: '#3B82F6' }}>
                  <Cpu size={18} />
                </div>
                <h3>Software & Materials</h3>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.25rem' }}>
                {/* Software Card */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '1.5rem' }}>
                  <h4 style={{ margin: '0 0 0.85rem 0', color: '#0f172a', fontWeight: 800, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ display: 'inline-flex', padding: '4px', background: 'rgba(139, 92, 246, 0.08)', borderRadius: '6px', color: '#8B5CF6' }}>
                      <Cpu size={16} />
                    </span>
                    Computing & Software
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#475569', fontSize: '0.9rem', lineHeight: '1.7' }}>
                    <li><strong>CAD Workstations:</strong> 30 Computers</li>
                    <li><strong>Licensed Software:</strong> SOLIDWORKS (30 Licenses)</li>
                    <li><strong>Open-Source Software:</strong> AutoCAD, Tinkercad</li>
                  </ul>
                </div>

                {/* Materials Card */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '1.5rem' }}>
                  <h4 style={{ margin: '0 0 0.85rem 0', color: '#0f172a', fontWeight: 800, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ display: 'inline-flex', padding: '4px', background: 'rgba(249, 115, 22, 0.08)', borderRadius: '6px', color: '#F97316' }}>
                      <Layers size={16} />
                    </span>
                    Filaments Used
                  </h4>
                  <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: '1.6', margin: '0 0 0.75rem 0' }}>
                    Supporting a wide range of engineering and rapid-prototyping materials for additive fabrication:
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {['PLA', 'TPU', 'PC', 'PA'].map((filament) => (
                      <span key={filament} style={{ background: '#ffffff', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '20px', padding: '4px 12px', fontSize: '0.82rem', fontWeight: 700 }}>
                        {filament}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Highlights / Capabilities Bar (from the second image!) ── */}
        <div className="lab-modal-highlights-container">
          <div className="lab-modal-highlights-bar">
            {highlights.map((item, idx) => {
              const HighlightIcon = item.icon;
              return (
                <div key={idx} className="lab-highlight-item">
                  <div className="lab-highlight-icon-wrapper">
                    <HighlightIcon size={18} />
                  </div>
                  <div className="lab-highlight-text">
                    <span className="lab-highlight-title">{item.title}</span>
                    <span className="lab-highlight-desc">{item.desc}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Call to Action Panel ── */}
        <div className="lab-modal-cta-panel">
          <div className="lab-cta-content">
            <h4>Interested in utilizing this facility?</h4>
            <p>Request lab access, book equipment, or explore ongoing research collaborations.</p>
          </div>
          <div className="lab-cta-actions">
            <button className="lab-cta-btn primary" onClick={() => setShowAlert(true)}>
              <Wrench size={15} />
              Book Equipment
            </button>
            <button className="lab-cta-btn secondary" onClick={() => setShowAlert(true)}>
              <Target size={15} />
              Submit Access Request
            </button>
          </div>
        </div>

      </div>

      {selectedEquipment && (
        <EquipmentViewerModal 
          equipment={selectedEquipment} 
          onClose={() => setSelectedEquipment(null)} 
          onBackToLab={() => setSelectedEquipment(null)}
        />
      )}

      {/* ── Geo-Tag Photo Lightbox Modal ── */}
      {selectedGeotag && (
        <div className="geotag-lightbox-overlay" onClick={() => setSelectedGeotag(null)}>
          <div className="geotag-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="geotag-lightbox-close" onClick={() => setSelectedGeotag(null)}>
              <X size={20} />
            </button>
            <div className="geotag-lightbox-img-box">
              <img 
                src={resolveImgUrl(selectedGeotag.photo_url)} 
                alt={selectedGeotag.caption || 'Geo-Tagged Photo'} 
              />
            </div>
            <div className="geotag-lightbox-details">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', color: '#f8fafc', fontWeight: 800 }}>
                    {selectedGeotag.caption || lab.lab_name}
                  </h3>
                  {selectedGeotag.location_name && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '0.9rem' }}>
                      <MapPin size={15} style={{ color: '#10b981' }} />
                      <span>{selectedGeotag.location_name}</span>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  {hasCoordinates(selectedGeotag) && (
                    <a
                      href={`https://www.google.com/maps?q=${selectedGeotag.latitude},${selectedGeotag.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="geotag-lightbox-map-btn"
                    >
                      <Compass size={15} />
                      <span>Maps: {Number(selectedGeotag.latitude).toFixed(4)}°, {Number(selectedGeotag.longitude).toFixed(4)}°</span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                  {selectedGeotag.created_at && (
                    <span style={{ color: '#94a3b8', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Calendar size={14} />
                      {formatGeotagDate(selectedGeotag.created_at)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Registration Required Alert Card ── */}
      {showAlert && (
        <div className="lab-modal-alert-overlay" onClick={() => setShowAlert(false)}>
          <div className="lab-modal-alert-card" onClick={(e) => e.stopPropagation()}>
            <div className="lab-modal-alert-icon">
              <Shield size={32} />
            </div>
            <h3>Registration Required</h3>
            <p>Please register on the portal to access lab with your identity.</p>
            
            <div className="lab-modal-alert-login-link-container">
              <span>Already have an account? </span>
              <Link to="/login" className="lab-modal-alert-login-link" onClick={() => setShowAlert(false)}>
                Log In
              </Link>
            </div>

            <button className="lab-modal-alert-btn" onClick={() => setShowAlert(false)}>
              Got it, thanks!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
