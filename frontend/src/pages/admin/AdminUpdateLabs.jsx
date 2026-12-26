import React, { useState, useEffect } from "react";
import {
  Wrench, Trash, Plus, Edit, PlusCircle, Save, Beaker, ImageIcon,
  FlaskConical, RefreshCw, X, Layout, Users, FileText, Settings, Upload,
  Camera, MapPin, Trash2, Navigation, CheckCircle2, AlertCircle, ExternalLink
} from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import API_BASE_URL from "../../config/api";

const EQUIPMENT_TEMPLATES = [
  {
    name: "Wipro 3D F300-2 Industrial 3D Printer",
    description: "Industrial FFF Technology with a large build volume, high-speed printing, and engineering material support.",
    specifications: "• Build Volume: 300 × 300 × 300 mm (approx. 11.8 × 11.8 × 11.8 in)\n• Print Head: Dual nozzle (in-situ lifting mechanism) with E3D V6 Hotend\n• Nozzle Temperature: Up to 310°C\n• Layer Resolution: 100 - 400 microns\n• Print Speed: Up to 200 mm/s (Travel Speed)\n• Bed Leveling: Automatic Kinematic 3-Point with Mesh Levelling System\n• Build Plate: Heated aluminum base with PEI-coated flexible spring steel\n• Material Support: PLA, ABS, ASA, PET-G, Nylon, Nylon-CF, TPU, TPE, PVA, metal-infused (like 316, 17-4PH)\n• Filament Management: Inbuilt dispensing unit with smart runout sensor and humidity monitoring\n• Connectivity & UI: Wi-Fi, Ethernet, USB; Quad-Core Cortex-A72, 7-inch Capacitive Touch Screen\n• Safety & Environment: Dual air-filtration system; enclosed, temperature-monitored chamber\n• Power Consumption: Maximum 850W"
  },
  {
    name: "Matter and Form THREE – Professional 3D Scanner",
    description: "Professional-grade 3D scanner designed for 3D printing, CAD modeling, reverse engineering, and research.",
    specifications: "• Technology: Stereo camera structured light (focusable) with proprietary ChromaSpec™ full-spectrum visible light color capture\n• Accuracy: Up to 33 μm (at 220 mm distance)\n• Resolution: 37 μm (at 220 mm distance) to 114 μm (at 700 mm)\n• Scanning Range: 20 cm to 100 cm\n• Scan / Process Speed: 4 seconds to capture; 10-15 seconds to process\n• Computing Hardware: Quad-core 64-bit SoC 1.5GHz with integrated GPU\n• Storage & Memory: 4 GB RAM, 16 GB internal storage\n• Output Formats: OBJ, PLY, XYZ, GLTF, DAE, STL, FBX\n• Connectivity: Wi-Fi, Gigabit Ethernet, built-in Hotspot\n• Software: Standalone, embedded web server Matter and Form"
  },
  {
    name: "Bambu Lab A1 Combo 3D Printer",
    description: "High-speed desktop 3D printer supporting multi-color printing (via AMS Lite) and fully automatic calibration.",
    specifications: "• Build Volume: 256 × 256 × 256 mm³\n• Multi-Color Capability: Up to 4 colors using the included AMS lite system\n• Max Toolhead Speed: 500 mm/s\n• Max Extruder Temperature: 300°C\n• Calibration: Full-auto (Z-offset, bed level, vibration resonance, and nozzle pressure)\n• Built-in Camera Resolution: Up to 1080p\n• Built-in Camera Features: Low frame rate, supports time-lapse generation\n• Connectivity: Wi-Fi\n• Remote Monitoring: Supported via Bambu Handy app and Bambu Studio"
  },
  {
    name: "SOLIDWORKS CAD Workstation (30 Licenses)",
    description: "Professional 3D CAD design software workstation with licensed access.",
    specifications: "• 30 Licensed SOLIDWORKS nodes\n• 3D Parametric Modeling\n• Assembly Design & Simulation\n• Draft & Sheet Metal Tools"
  },
  {
    name: "AutoCAD & Tinkercad Design Suite",
    description: "Open-source and standard educational design tools for 2D drafting and rapid 3D concept modeling.",
    specifications: "• 2D & 3D Drafting in AutoCAD\n• Easy 3D modeling in Tinkercad\n• Cloud collaboration and classroom sharing"
  },
  {
    name: "Additive Manufacturing Filaments Kit",
    description: "Engineering-grade filaments bundle for additive fabrication operations.",
    specifications: "• Materials: PLA, TPU, PC, PA\n• Assorted colors and diameters\n• High tensile strength and flexibility options"
  }
];

export default function AdminUpdateLabs() {
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Modals
  const [labModal, setLabModal] = useState({ open: false, mode: "create", data: null });
  const [equipmentModal, setEquipmentModal] = useState({ open: false, lab: null });
  const [geotagModal, setGeotagModal] = useState({ open: false, lab: null });
  const [geotagPhotos, setGeotagPhotos] = useState([]);
  const [loadingGeotags, setLoadingGeotags] = useState(false);
  const [uploadingGeotag, setUploadingGeotag] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [geotagFeedback, setGeotagFeedback] = useState(null);
  const [geotagForm, setGeotagForm] = useState({
    caption: "",
    latitude: "",
    longitude: "",
    location_name: "Vel Tech Campus - AICTE IDEA Lab",
    photo: null,
    previewUrl: null
  });

  // Equip Form State
  const [equipForm, setEquipForm] = useState({
    equipment_name: "",
    equipment_description: "",
    equipment_specifications: "",
    equipment_image: null
  });

  // Fetch Labs from backend
  const fetchLabs = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/lab/available_labs.php`);
      const result = await response.json();
      if (result.status === "success") {
        setLabs(result.data);
        setError(null);
      } else {
        setError(result.message || "Failed to load laboratories");
      }
    } catch (err) {
      console.error(err);
      setError("Server connection error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLabs();
  }, []);

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith("/src/") || imagePath.startsWith("http") || imagePath.startsWith("data:")) {
      return imagePath;
    }
    let path = imagePath;
    if (!path.startsWith("/")) {
      path = "/" + path;
    }
    if (path.startsWith("/uploads/")) {
      return `${API_BASE_URL}${path}`;
    }
    const baseUrl = API_BASE_URL.replace("/backend", "");
    return `${baseUrl}${path}`;
  };

  // Lab form submit handler
  const handleLabSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    const formData = new FormData(e.target);
    const mode = labModal.mode;
    const url = mode === "create" 
      ? `${API_BASE_URL}/api/lab/create_lab.php`
      : `${API_BASE_URL}/api/lab/update_lab.php`;

    if (mode === "edit" && labModal.data) {
      formData.append("id", labModal.data.id);
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        body: formData
      });
      const result = await response.json();
      if (result.status === "success") {
        setLabModal({ open: false, mode: "create", data: null });
        fetchLabs();
      } else {
        alert(result.message || "Error saving laboratory");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to submit laboratory details");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectTemplate = (tempIndex) => {
    if (tempIndex === "") {
      setEquipForm({
        equipment_name: "",
        equipment_description: "",
        equipment_specifications: "",
        equipment_image: null
      });
      return;
    }
    const template = EQUIPMENT_TEMPLATES[tempIndex];
    setEquipForm({
      ...equipForm,
      equipment_name: template.name,
      equipment_description: template.description,
      equipment_specifications: template.specifications
    });
  };

  // Equipment form submit handler
  const handleAddEquipment = async (e) => {
    e.preventDefault();
    if (!equipForm.equipment_name.trim()) {
      alert("Please enter the Equipment Name.");
      return;
    }
    if (!equipmentModal.lab) return;
    
    setSubmitting(true);
    const formData = new FormData();
    formData.append("lab_id", equipmentModal.lab.id);
    formData.append("equipment_name", equipForm.equipment_name);
    formData.append("equipment_description", equipForm.equipment_description);
    formData.append("equipment_specifications", equipForm.equipment_specifications);
    
    if (equipForm.equipment_image) {
      formData.append("equipment_image", equipForm.equipment_image);
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/lab/add_equipment.php`, {
        method: "POST",
        body: formData
      });
      const result = await response.json();
      if (result.status === "success") {
        // Reset form
        setEquipForm({
          equipment_name: "",
          equipment_description: "",
          equipment_specifications: "",
          equipment_image: null
        });
        // Clear file input
        const fileInput = document.getElementById("equip-img-file");
        if (fileInput) fileInput.value = "";
        
        // Refresh lab equipments list inside modal
        const updatedLabResp = await fetch(`${API_BASE_URL}/api/lab/available_labs.php`);
        const updatedLabResult = await updatedLabResp.json();
        if (updatedLabResult.status === "success") {
          const freshLab = updatedLabResult.data.find(l => l.id === equipmentModal.lab.id);
          if (freshLab) {
            setEquipmentModal({ open: true, lab: freshLab });
          }
          setLabs(updatedLabResult.data);
        }
      } else {
        alert(result.message || "Error adding equipment");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to add equipment");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete equipment
  const handleDeleteEquipment = async (equipId) => {
    if (!confirm("Are you sure you want to delete this equipment?")) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/lab/delete_equipment.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: equipId })
      });
      const result = await response.json();
      if (result.status === "success") {
        // Refresh lab equipments list inside modal
        const updatedLabResp = await fetch(`${API_BASE_URL}/api/lab/available_labs.php`);
        const updatedLabResult = await updatedLabResp.json();
        if (updatedLabResult.status === "success") {
          const freshLab = updatedLabResult.data.find(l => l.id === equipmentModal.lab.id);
          if (freshLab) {
            setEquipmentModal({ open: true, lab: freshLab });
          }
          setLabs(updatedLabResult.data);
        }
      } else {
        alert(result.message || "Error deleting equipment");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to delete equipment");
    }
  };

  // Delete laboratory
  const handleDeleteLab = async (labId) => {
    if (!confirm("Are you sure you want to delete this laboratory? This will also delete all registered equipment for this lab!")) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/lab/delete_lab.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: labId })
      });
      const result = await response.json();
      if (result.status === "success") {
        alert("Laboratory deleted successfully.");
        fetchLabs();
      } else {
        alert(result.message || "Error deleting laboratory");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to delete laboratory");
    }
  };

  // ---------------- Geo Tag Photos Handlers ----------------
  const openGeotagModal = async (lab) => {
    setGeotagModal({ open: true, lab });
    setGeotagPhotos(lab.geotag_photos || []);
    setGeotagFeedback(null);
    setGeotagForm({
      caption: "",
      latitude: "",
      longitude: "",
      location_name: "Vel Tech High Tech - AICTE IDEA Lab",
      photo: null,
      previewUrl: null
    });

    setLoadingGeotags(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/lab/get_geotag_photos.php?lab_id=${lab.id}`);
      const json = await res.json();
      if (json.status === "success" && Array.isArray(json.data)) {
        setGeotagPhotos(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch geotag photos:", err);
    } finally {
      setLoadingGeotags(false);
    }
  };

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeotagForm((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6)
        }));
        setDetectingLocation(false);
      },
      (err) => {
        console.warn("GPS error:", err);
        alert("Could not detect GPS location. Please enter manually.");
        setDetectingLocation(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleGeotagFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setGeotagForm((prev) => ({
        ...prev,
        photo: file,
        previewUrl: URL.createObjectURL(file)
      }));
    }
  };

  const handleUploadGeotag = async (e) => {
    e.preventDefault();
    if (!geotagModal.lab) return;
    if (!geotagForm.photo) {
      setGeotagFeedback({ type: "error", message: "Please select a photo file to upload." });
      return;
    }

    setUploadingGeotag(true);
    setGeotagFeedback(null);

    const formData = new FormData();
    formData.append("lab_id", geotagModal.lab.id);
    formData.append("photo", geotagForm.photo);
    formData.append("caption", geotagForm.caption.trim());
    formData.append("latitude", geotagForm.latitude.trim());
    formData.append("longitude", geotagForm.longitude.trim());
    formData.append("location_name", geotagForm.location_name.trim());

    try {
      const res = await fetch(`${API_BASE_URL}/api/lab/add_geotag_photo.php`, {
        method: "POST",
        body: formData
      });
      const result = await res.json();
      if (result.status === "success") {
        const newPhoto = result.data;
        const updated = [newPhoto, ...geotagPhotos];
        setGeotagPhotos(updated);

        // Update labs list count
        setLabs((prev) =>
          prev.map((l) =>
            l.id === geotagModal.lab.id
              ? {
                  ...l,
                  geotag_photos: updated,
                  geotag_count: updated.length
                }
              : l
          )
        );

        // Reset form
        setGeotagForm({
          caption: "",
          latitude: "",
          longitude: "",
          location_name: "Vel Tech High Tech - AICTE IDEA Lab",
          photo: null,
          previewUrl: null
        });
        const fileInput = document.getElementById("geotag-file-input");
        if (fileInput) fileInput.value = "";

        setGeotagFeedback({ type: "success", message: "Geo tag photo uploaded successfully!" });
        setTimeout(() => setGeotagFeedback(null), 3500);
      } else {
        setGeotagFeedback({ type: "error", message: result.message || "Failed to upload photo." });
      }
    } catch (err) {
      console.error(err);
      setGeotagFeedback({ type: "error", message: "Server connection failed." });
    } finally {
      setUploadingGeotag(false);
    }
  };

  const handleDeleteGeotag = async (photoId) => {
    if (!window.confirm("Are you sure you want to delete this geotagged photo?")) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/lab/delete_geotag_photo.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: photoId })
      });
      const result = await res.json();
      if (result.status === "success") {
        const updated = geotagPhotos.filter((p) => p.id !== photoId);
        setGeotagPhotos(updated);

        setLabs((prev) =>
          prev.map((l) =>
            l.id === geotagModal.lab.id
              ? {
                  ...l,
                  geotag_photos: updated,
                  geotag_count: updated.length
                }
              : l
          )
        );
        setGeotagFeedback({ type: "success", message: "Geo tag photo deleted." });
        setTimeout(() => setGeotagFeedback(null), 3000);
      } else {
        alert(result.message || "Failed to delete photo");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting photo");
    }
  };

  return (
    <div className="admin-update-labs-page">
      {/* Page Header */}
      <div className="admin-labs-header">
        <div>
          <h1 className="admin-labs-title">State of Art Labs Management</h1>
          <p className="admin-labs-subtitle">
            Configure laboratory spaces, edit descriptions, capacities, and manage technical equipment parameters.
          </p>
        </div>
        <div className="header-actions">
          <Button 
            variant="secondary" 
            onClick={fetchLabs} 
            className="refresh-btn"
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </Button>
          <Button 
            variant="primary" 
            onClick={() => setLabModal({ open: true, mode: "create", data: null })}
          >
            <Plus size={18} />
            Create Laboratory
          </Button>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <Button variant="secondary" onClick={fetchLabs}>Retry</Button>
        </div>
      )}

      {/* Laboratories Grid */}
      {loading ? (
        <div className="labs-loading-container">
          <div className="custom-spinner"></div>
          <p>Fetching laboratory spaces...</p>
        </div>
      ) : labs.length === 0 ? (
        <Card className="empty-labs-card">
          <FlaskConical size={64} className="empty-icon" />
          <h3>No Laboratories Defined</h3>
          <p>Create a laboratory workspace to start registering spaces and equipment.</p>
          <Button 
            variant="primary" 
            onClick={() => setLabModal({ open: true, mode: "create", data: null })}
          >
            Create First Laboratory
          </Button>
        </Card>
      ) : (
        <div className="labs-grid">
          {labs.map((lab) => (
            <Card key={lab.id} className="lab-manage-card" style={{ padding: 0, marginBottom: "24px" }}>
              <div className="lab-card-banner">
                {lab.lab_cover_image ? (
                  <img src={getImageUrl(lab.lab_cover_image)} alt={lab.name} className="banner-img" />
                ) : (
                  <div className="banner-gradient-placeholder" />
                )}
                <Badge 
                  label={lab.lab_category || "General"} 
                  type="info" 
                  className="lab-category-badge" 
                />
                <button
                  className="delete-lab-btn-overlay"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteLab(lab.id);
                  }}
                  title="Delete Laboratory Space"
                  style={{
                    position: "absolute",
                    top: "12px",
                    right: "12px",
                    background: "rgba(239, 68, 68, 0.9)",
                    border: "none",
                    color: "white",
                    padding: "8px",
                    borderRadius: "50%",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                    transition: "all 0.2s z-index"
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = "#ef4444";
                    e.currentTarget.style.transform = "scale(1.1)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = "rgba(239, 68, 68, 0.9)";
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  <Trash size={14} />
                </button>
              </div>
              <div className="lab-card-body">
                <div className="lab-card-title-row">
                  <h3 className="lab-title-text">{lab.name}</h3>
                  <div className={`status-dot-indicator ${lab.status === "Available" ? "status-online" : "status-offline"}`} title={lab.status} />
                </div>
                
                <p className="lab-desc-truncate">
                  {lab.lab_description || "No description provided for this laboratory workspace."}
                </p>

                <div className="lab-stats-flex">
                  <div className="lab-stat-item">
                    <span className="stat-label">Capacity</span>
                    <span className="stat-val"><Users size={14} /> {lab.total} Students</span>
                  </div>
                  <div className="lab-stat-item">
                    <span className="stat-label">Equipment</span>
                    <span className="stat-val"><Wrench size={14} /> {lab.equipment?.length || 0} Registered</span>
                  </div>
                  <div className="lab-stat-item">
                    <span className="stat-label">Geo Photos</span>
                    <span className="stat-val" style={{ color: "#166534", fontWeight: 700 }}>
                      <Camera size={13} color="#16a34a" /> {lab.geotag_count || 0}
                    </span>
                  </div>
                </div>

                <div className="lab-card-actions">
                  <button 
                    className="manage-eq-btn"
                    onClick={() => setEquipmentModal({ open: true, lab })}
                  >
                    <Settings size={14} />
                    <span>Manage Equipment</span>
                  </button>
                  <button 
                    className="edit-lab-info-btn"
                    onClick={() => setLabModal({ open: true, mode: "edit", data: lab })}
                  >
                    <Edit size={14} />
                    <span>Edit Details</span>
                  </button>
                  <button 
                    className="geotag-card-btn"
                    onClick={() => openGeotagModal(lab)}
                    title="Add and manage Geo Tag photos"
                  >
                    <Camera size={14} />
                    <span>Add Geo Tag Photos ({lab.geotag_count || 0})</span>
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Lab Create/Edit Modal */}
      {labModal.open && (
        <Modal 
          onClose={() => setLabModal({ open: false, mode: "create", data: null })}
          title={labModal.mode === "create" ? "Create New Laboratory" : "Edit Laboratory Details"}
          className="lab-edit-modal"
          hideDefaultClose={true}
        >
          <form onSubmit={handleLabSubmit} className="lab-details-form" encode="multipart/form-data">
            <div className="form-grid">
              <div className="form-group-admin">
                <label>Laboratory Name *</label>
                <input 
                  type="text" 
                  name="lab_name" 
                  required 
                  placeholder="e.g. Additive Manufacturing Lab" 
                  defaultValue={labModal.data?.name || ""} 
                />
              </div>

              <div className="form-group-admin">
                <label>Lab Category</label>
                <input 
                  type="text" 
                  name="lab_category" 
                  placeholder="e.g. Laboratory, Workshop" 
                  defaultValue={labModal.data?.lab_category || "Laboratory"} 
                />
              </div>

              <div className="form-group-admin-row">
                <div className="form-group-admin half-width">
                  <label>Capacity (Students) *</label>
                  <input 
                    type="number" 
                    name="capacity" 
                    required 
                    min="1" 
                    defaultValue={labModal.data?.total || 30} 
                  />
                </div>
                <div className="form-group-admin half-width">
                  <label>Status</label>
                  <select name="status" defaultValue={labModal.data?.status || "Available"}>
                    <option value="Available">Available</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="form-group-admin">
                <label>Icon Name (lucide-react)</label>
                <input 
                  type="text" 
                  name="icon_name" 
                  placeholder="e.g. flask, wrench, cpu" 
                  defaultValue={labModal.data?.icon || "flask"} 
                />
              </div>

              <div className="form-group-admin">
                <label>Cover Image</label>
                <div className="image-upload-wrapper">
                  <input 
                    type="file" 
                    name="cover_image" 
                    accept="image/*"
                    className="file-upload-input"
                    id="lab-cover-file"
                  />
                  <label htmlFor="lab-cover-file" className="file-upload-label">
                    <Upload size={18} />
                    <span>Choose lab cover photo</span>
                  </label>
                  {labModal.data?.lab_cover_image && (
                    <span className="file-preview-indicator">
                      Current: {labModal.data.lab_cover_image.split("/").pop()}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-group-admin full-width">
                <label>Laboratory Description</label>
                <textarea 
                  name="lab_description" 
                  rows="4" 
                  placeholder="Summarize the laboratory purposes, resources, focus areas..."
                  defaultValue={labModal.data?.lab_description || ""}
                />
              </div>
            </div>

            <div className="modal-actions-wrapper">
              <Button 
                variant="secondary" 
                type="button"
                onClick={() => setLabModal({ open: false, mode: "create", data: null })}
              >
                Cancel
              </Button>
              <Button 
                variant="primary" 
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Saving..." : "Save Laboratory"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Equipment List & Add Modal */}
      {equipmentModal.open && equipmentModal.lab && (
        <Modal 
          onClose={() => setEquipmentModal({ open: false, lab: null })}
          title={`Equipment Inventory - ${equipmentModal.lab.name}`}
          className="large-modal"
          hideDefaultClose={true}
        >
          {/* Lab Space Description Editor Inline */}
          <div className="lab-description-editor-box" style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #cbd5e1', marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: '700', color: '#1f2937' }}>Laboratory Space Description</h4>
            <textarea
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#ffffff', boxSizing: 'border-box', color: '#1f2937' }}
              rows="3"
              placeholder="Enter laboratory description for the landing page..."
              defaultValue={equipmentModal.lab.lab_description || ""}
              onBlur={async (e) => {
                const newDesc = e.target.value;
                if (newDesc === equipmentModal.lab.lab_description) return;
                
                try {
                  const response = await fetch(`${API_BASE_URL}/api/lab/update_lab.php`, {
                    method: "POST",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: new URLSearchParams({
                      id: equipmentModal.lab.id,
                      lab_description: newDesc
                    })
                  });
                  const result = await response.json();
                  if (result.status === "success") {
                    setLabs(labs.map(l => l.id === equipmentModal.lab.id ? { ...l, lab_description: newDesc } : l));
                    equipmentModal.lab.lab_description = newDesc;
                  }
                } catch (err) {
                  console.error(err);
                }
              }}
            />
            <span style={{ fontSize: '11px', color: '#6b7280', display: 'block', marginTop: '4px' }}>
              💡 Hint: Edit the text above and click outside the box to automatically update the lab's landing page description.
            </span>
          </div>

          <div className="equipment-modal-body">
            {/* Equipment Grid Section */}
            <div className="equipment-inventory-section">
              <h4 className="inventory-header">Current Equipment List</h4>
              
              {!equipmentModal.lab.equipment || equipmentModal.lab.equipment.length === 0 ? (
                <div className="no-equipments-banner">
                  <ImageIcon size={32} />
                  <p>No equipment registered for this laboratory.</p>
                </div>
              ) : (
                <div className="equipment-manage-list">
                  {equipmentModal.lab.equipment.map((eq) => (
                    <div key={eq.id} className="equip-item-row">
                      <div className="equip-item-preview">
                        {eq.equipment_image ? (
                          <img src={getImageUrl(eq.equipment_image)} alt={eq.equipment_name} />
                        ) : (
                          <div className="placeholder-icon">
                            <ImageIcon size={20} />
                          </div>
                        )}
                      </div>
                      <div className="equip-item-details">
                        <h5 className="equip-name">{eq.equipment_name}</h5>
                        <p className="equip-desc">{eq.equipment_desc || eq.equipment_description}</p>
                        {eq.equipment_specifications && (
                          <div className="equip-specs-tag">
                            <strong>Specs:</strong> {eq.equipment_specifications.substring(0, 80)}...
                          </div>
                        )}
                      </div>
                      <button 
                        className="delete-equip-btn"
                        onClick={() => handleDeleteEquipment(eq.id)}
                        title="Delete Equipment"
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Equipment Form Section */}
            <div className="add-equipment-form-section">
              <h4 className="inventory-header">Add New Equipment</h4>
              <form onSubmit={handleAddEquipment} className="equipment-input-form">
                
                {/* Autoload Template Dropdown */}
                <div className="form-group-admin" style={{ marginBottom: '4px' }}>
                  <label style={{ color: '#4f46e5', fontWeight: '700' }}>Quick Load Template</label>
                  <select 
                    onChange={e => handleSelectTemplate(e.target.value)}
                    style={{ border: '1px solid #818cf8', background: '#ffffff', color: '#111827', padding: '10px', borderRadius: '8px', fontSize: '13.5px' }}
                  >
                    <option value="">-- Choose a pre-defined hardware/software --</option>
                    {EQUIPMENT_TEMPLATES.map((temp, idx) => (
                      <option key={idx} value={idx}>{temp.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group-admin">
                  <label>Equipment Name *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Wipro 3D F300-2 Industrial 3D Printer" 
                    value={equipForm.equipment_name}
                    onChange={e => setEquipForm({ ...equipForm, equipment_name: e.target.value })}
                  />
                </div>

                <div className="form-group-admin">
                  <label>Equipment Description</label>
                  <textarea 
                    className="equip-desc-textarea"
                    rows="2" 
                    placeholder="General description of the hardware..."
                    value={equipForm.equipment_description}
                    onChange={e => setEquipForm({ ...equipForm, equipment_description: e.target.value })}
                  />
                </div>

                <div className="form-group-admin">
                  <label>Specifications / Features</label>
                  <textarea 
                    className="equip-specs-textarea"
                    rows="3" 
                    placeholder="• Dual Camera System&#10;• Wi-Fi Connectivity&#10;• High Precision"
                    value={equipForm.equipment_specifications}
                    onChange={e => setEquipForm({ ...equipForm, equipment_specifications: e.target.value })}
                  />
                </div>

                <div className="form-group-admin">
                  <label>Equipment Image</label>
                  <div className="image-upload-wrapper">
                    <input 
                      type="file" 
                      accept="image/*"
                      className="file-upload-input"
                      id="equip-img-file"
                      onChange={e => setEquipForm({ ...equipForm, equipment_image: e.target.files[0] })}
                    />
                    <label htmlFor="equip-img-file" className="file-upload-label">
                      <Upload size={16} />
                      <span>{equipForm.equipment_image ? equipForm.equipment_image.name : "Select hardware photo"}</span>
                    </label>
                  </div>
                </div>

                <Button 
                  variant="success" 
                  type="submit" 
                  className="add-equip-submit"
                  disabled={submitting}
                >
                  <PlusCircle size={16} />
                  {submitting ? "Adding..." : "Add to Laboratory"}
                </Button>
              </form>
            </div>
          </div>
        </Modal>
      )}

      {/* Geo Tagged Photos Management Modal */}
      {geotagModal.open && geotagModal.lab && (
        <Modal 
          onClose={() => setGeotagModal({ open: false, lab: null })}
          title={`Geo Tag Photos - ${geotagModal.lab.name}`}
          className="large-modal geotag-modal-container"
          hideDefaultClose={true}
        >
          {/* Subheader Information */}
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "10px",
            padding: "14px 18px",
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            borderRadius: "12px",
            marginBottom: "20px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "#dcfce7",
                color: "#166534",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                <Camera size={20} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#166534" }}>
                  Laboratory Geo Tagged Evidence & Photos
                </h4>
                <p style={{ margin: "2px 0 0 0", fontSize: "0.8rem", color: "#15803d" }}>
                  Official photographic evidence with GPS location tags for AICTE IDEA Lab verification.
                </p>
              </div>
            </div>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 12px",
              background: "#ffffff",
              borderRadius: "20px",
              border: "1px solid #86efac",
              fontSize: "0.825rem",
              fontWeight: 700,
              color: "#166534"
            }}>
              <MapPin size={14} color="#16a34a" />
              <span>{geotagPhotos.length} {geotagPhotos.length === 1 ? "Photo" : "Photos"} Uploaded</span>
            </div>
          </div>

          {/* Feedback Alert if any */}
          {geotagFeedback && (
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "12px 16px",
              borderRadius: "10px",
              marginBottom: "18px",
              fontSize: "0.875rem",
              fontWeight: 600,
              backgroundColor: geotagFeedback.type === "error" ? "#fee2e2" : "#dcfce7",
              color: geotagFeedback.type === "error" ? "#991b1b" : "#166534",
              border: `1px solid ${geotagFeedback.type === "error" ? "#fca5a5" : "#86efac"}`
            }}>
              {geotagFeedback.type === "error" ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
              <span>{geotagFeedback.message}</span>
            </div>
          )}

          {/* Main 2-column layout: Photos Gallery (left) & Add Photo Form (right) */}
          <div className="geotag-modal-grid">
            {/* Left Column: Gallery of Existing Photos with Delete Option */}
            <div className="geotag-gallery-pane">
              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "14px",
                paddingBottom: "8px",
                borderBottom: "1px solid #e2e8f0"
              }}>
                <h4 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#1e293b" }}>
                  Uploaded Geo Tag Photos ({geotagPhotos.length})
                </h4>
                {loadingGeotags && (
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Loading...</span>
                )}
              </div>

              {geotagPhotos.length === 0 ? (
                <div style={{
                  padding: "48px 20px",
                  textAlign: "center",
                  background: "#f8fafc",
                  borderRadius: "12px",
                  border: "1.5px dashed #cbd5e1"
                }}>
                  <Camera size={44} color="#94a3b8" style={{ marginBottom: "12px", opacity: 0.7 }} />
                  <h5 style={{ margin: "0 0 6px 0", fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}>
                    No Geo Tag Photos Yet
                  </h5>
                  <p style={{ margin: 0, fontSize: "0.825rem", color: "#64748b" }}>
                    Use the form on the right to upload the first geo-tagged photo for this laboratory.
                  </p>
                </div>
              ) : (
                <div className="geotag-cards-list">
                  {geotagPhotos.map((item) => (
                    <div key={item.id} className="geotag-item-card">
                      <div className="geotag-img-wrap">
                        <img 
                          src={getImageUrl(item.photo_url)} 
                          alt={item.caption || "Geo tag photo"} 
                          className="geotag-thumb-img"
                        />
                        <a 
                          href={getImageUrl(item.photo_url)} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="geotag-view-full-btn"
                          title="View Full Photo"
                        >
                          <ExternalLink size={13} />
                        </a>
                      </div>

                      <div className="geotag-info-wrap">
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "8px" }}>
                          <h5 className="geotag-caption-title">
                            {item.caption || geotagModal.lab.name}
                          </h5>
                          {/* DELETE OPTION */}
                          <button
                            type="button"
                            onClick={() => handleDeleteGeotag(item.id)}
                            className="geotag-delete-btn"
                            title="Delete this geo tag photo"
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        </div>

                        {/* Metadata: Coordinates, Location name, Date */}
                        <div className="geotag-meta-details">
                          {(item.latitude && item.longitude && Number(item.latitude) !== 0 && Number(item.longitude) !== 0) ? (
                            <div className="geotag-meta-row coordinates-row">
                              <Navigation size={12} color="#0284c7" />
                              <span>GPS: {Number(item.latitude).toFixed(4)}°, {Number(item.longitude).toFixed(4)}°</span>
                            </div>
                          ) : null}
                          {item.location_name && (
                            <div className="geotag-meta-row location-row">
                              <MapPin size={12} color="#16a34a" />
                              <span>{item.location_name}</span>
                            </div>
                          )}
                          <div className="geotag-date-text">
                            Added: {item.created_at ? new Date(item.created_at).toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric' }) : "Recently"}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Add Geo Tag Photo Form */}
            <div className="geotag-upload-pane">
              <div style={{
                marginBottom: "14px",
                paddingBottom: "8px",
                borderBottom: "1px solid #e2e8f0"
              }}>
                <h4 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#1e293b" }}>
                  Add Geo Tag Photo
                </h4>
                <p style={{ margin: "2px 0 0 0", fontSize: "0.8rem", color: "#64748b" }}>
                  Upload photo with GPS coordinates & location details.
                </p>
              </div>

              <form onSubmit={handleUploadGeotag} className="geotag-form-box">
                {/* Photo File Picker & Preview */}
                <div className="form-group-admin">
                  <label>Select Photo *</label>
                  <div className="geotag-file-picker-box">
                    <input 
                      type="file" 
                      id="geotag-file-input"
                      accept="image/*"
                      onChange={handleGeotagFileChange}
                      required
                      style={{ display: "none" }}
                    />
                    <label htmlFor="geotag-file-input" className="geotag-file-dropzone">
                      {geotagForm.previewUrl ? (
                        <div style={{ textAlign: "center", padding: "10px" }}>
                          <img 
                            src={geotagForm.previewUrl} 
                            alt="Preview" 
                            style={{ maxHeight: "140px", maxWidth: "100%", borderRadius: "8px", objectFit: "contain", marginBottom: "8px" }} 
                          />
                          <p style={{ margin: 0, fontSize: "0.8rem", color: "#2563eb", fontWeight: 600 }}>
                            Click to change photo
                          </p>
                        </div>
                      ) : (
                        <div style={{ textAlign: "center", padding: "18px 10px" }}>
                          <Camera size={30} color="#2563eb" style={{ marginBottom: "6px" }} />
                          <p style={{ margin: "0 0 4px 0", fontSize: "0.875rem", fontWeight: 600, color: "#1e293b" }}>
                            Click to select photo
                          </p>
                          <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                            JPG, PNG, WEBP (Max 10MB)
                          </span>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                {/* Caption / Title */}
                <div className="form-group-admin">
                  <label>Caption / Photo Title</label>
                  <input 
                    type="text"
                    placeholder="e.g. Drone Assembly Bay - Front Inspection"
                    value={geotagForm.caption}
                    onChange={(e) => setGeotagForm({ ...geotagForm, caption: e.target.value })}
                  />
                </div>

                {/* Location Name */}
                <div className="form-group-admin">
                  <label>Location / Room Name</label>
                  <input 
                    type="text"
                    placeholder="e.g. Vel Tech High Tech Campus, Block F, Room 004"
                    value={geotagForm.location_name}
                    onChange={(e) => setGeotagForm({ ...geotagForm, location_name: e.target.value })}
                  />
                </div>

                {/* GPS Coordinates with Auto-Detect Button */}
                <div className="form-group-admin">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                    <label style={{ margin: 0, color: "#475569", fontWeight: 600 }}>
                      GPS Coordinates <span style={{ color: "#94a3b8", fontWeight: 400 }}>(Optional / Not Mandatory)</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleDetectGPS}
                      disabled={detectingLocation}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        background: "#eff6ff",
                        border: "1px solid #bfdbfe",
                        color: "#1d4ed8",
                        padding: "3px 8px",
                        borderRadius: "6px",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        cursor: "pointer"
                      }}
                    >
                      <Navigation size={12} />
                      {detectingLocation ? "Detecting..." : "Auto-Detect GPS"}
                    </button>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <input 
                      type="text"
                      placeholder="Latitude (Optional)"
                      value={geotagForm.latitude}
                      onChange={(e) => setGeotagForm({ ...geotagForm, latitude: e.target.value })}
                    />
                    <input 
                      type="text"
                      placeholder="Longitude (Optional)"
                      value={geotagForm.longitude}
                      onChange={(e) => setGeotagForm({ ...geotagForm, longitude: e.target.value })}
                    />
                  </div>
                  <span style={{ fontSize: "0.74rem", color: "#94a3b8", marginTop: "4px", display: "block" }}>
                    💡 Coordinates are not mandatory. You can upload lab photos with or without GPS coordinates.
                  </span>
                </div>

                {/* Submit button */}
                <div style={{ marginTop: "18px" }}>
                  <button
                    type="submit"
                    disabled={uploadingGeotag}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "10px",
                      padding: "11px 18px",
                      fontSize: "0.925rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      boxShadow: "0 4px 12px rgba(22, 163, 74, 0.25)",
                      transition: "all 0.2s"
                    }}
                  >
                    <Upload size={17} />
                    {uploadingGeotag ? "Uploading Photo..." : "Add Geo Tag Photo"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Modal Footer */}
          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: "24px",
            paddingTop: "16px",
            borderTop: "1px solid #f1f5f9"
          }}>
            <button
              type="button"
              onClick={() => setGeotagModal({ open: false, lab: null })}
              style={{
                padding: "9px 22px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                background: "#f8fafc",
                color: "#475569",
                fontSize: "0.875rem",
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              Done / Close
            </button>
          </div>
        </Modal>
      )}

      {/* Styled Embed CSS */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .admin-update-labs-page {
          padding: 8px 0;
          color: #1f2937;
        }
        
        .admin-labs-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
          flex-wrap: wrap;
          gap: 16px;
          background: #ffffff;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          border: 1px solid #e2e8f0;
        }

        .admin-labs-title {
          font-size: 26px;
          font-weight: 800;
          color: #111827;
          margin: 0;
          letter-spacing: -0.02em;
        }

        .admin-labs-subtitle {
          font-size: 14px;
          color: #4b5563;
          margin: 6px 0 0 0;
        }

        .header-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .refresh-btn {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .error-banner {
          background: #fee2e2;
          border: 1px solid #fca5a5;
          color: #991b1b;
          padding: 16px;
          border-radius: 10px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .labs-loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 0;
          color: #6b7280;
        }

        .custom-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #e5e7eb;
          border-top: 3px solid #4f46e5;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 16px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .empty-labs-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 60px 20px;
          text-align: center;
        }

        .empty-icon {
          color: #9ca3af;
          margin-bottom: 20px;
        }

        .empty-labs-card h3 {
          font-size: 18px;
          margin: 0 0 8px 0;
          color: #111827;
        }

        .empty-labs-card p {
          color: #6b7280;
          font-size: 14px;
          max-width: 380px;
          margin: 0 0 24px 0;
        }

        /* Labs Grid */
        .labs-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 24px;
        }

        .lab-manage-card {
          border: 1px solid #e5e7eb;
          overflow: hidden;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          background: #ffffff;
          border-radius: 14px;
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .lab-manage-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 20px -5px rgba(0, 0, 0, 0.08), 0 8px 8px -5px rgba(0, 0, 0, 0.04);
          border-color: #cbd5e1;
        }

        .lab-card-banner {
          height: 160px;
          position: relative;
          background: #f3f4f6;
          overflow: hidden;
        }

        .banner-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }

        .lab-manage-card:hover .banner-img {
          transform: scale(1.05);
        }

        .banner-gradient-placeholder {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
          opacity: 0.8;
        }

        .lab-category-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .lab-card-body {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .lab-card-title-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 10px;
          min-height: 48px;
        }

        .lab-title-text {
          font-size: 18px;
          font-weight: 700;
          color: #111827;
          margin: 0;
          line-height: 1.3;
          flex: 1;
          margin-right: 8px;
        }

        .status-dot-indicator {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .status-online {
          background-color: #10B981;
          box-shadow: 0 0 0 2px #d1fae5;
        }

        .status-offline {
          background-color: #f59e0b;
          box-shadow: 0 0 0 2px #fef3c7;
        }

        .lab-desc-truncate {
          font-size: 13.5px;
          color: #4b5563;
          margin: 0 0 20px 0;
          line-height: 1.5;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          height: 40px;
        }

        .lab-stats-flex {
          display: flex;
          border-top: 1px solid #f3f4f6;
          border-bottom: 1px solid #f3f4f6;
          padding: 12px 0;
          margin-bottom: 18px;
          gap: 16px;
        }

        .lab-stat-item {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .stat-label {
          font-size: 10.5px;
          text-transform: uppercase;
          color: #9ca3af;
          font-weight: 700;
          letter-spacing: 0.05em;
        }

        .stat-val {
          font-size: 13.5px;
          font-weight: 600;
          color: #374151;
          margin-top: 4px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .lab-card-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: auto;
        }

        .lab-card-actions button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 10px;
          border-radius: 8px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .manage-eq-btn {
          background-color: #f3f4f6;
          border: 1px solid #e5e7eb;
          color: #374151;
        }

        .manage-eq-btn:hover {
          background-color: #e5e7eb;
          border-color: #cbd5e1;
        }

        .edit-lab-info-btn {
          background-color: #eff6ff;
          border: 1px solid #bfdbfe;
          color: #1d4ed8;
        }

        .edit-lab-info-btn:hover {
          background-color: #dbeafe;
          border-color: #93c5fd;
        }

        .geotag-card-btn {
          grid-column: span 2;
          background-color: #f0fdf4 !important;
          border: 1px solid #bbf7d0 !important;
          color: #166534 !important;
          padding: 9px 12px !important;
          font-weight: 700 !important;
          font-size: 13px !important;
        }

        .geotag-card-btn:hover {
          background-color: #dcfce7 !important;
          border-color: #86efac !important;
          color: #14532d !important;
          transform: translateY(-1px);
        }

        /* Forms Styling */
        .lab-details-form {
          padding: 6px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
          margin-bottom: 24px;
        }

        .form-group-admin-row {
          display: flex;
          gap: 16px;
        }

        .half-width {
          flex: 1;
        }

        .form-group-admin {
          display: flex;
          flex-direction: column;
          gap: 7px;
          margin-bottom: 16px;
        }

        .form-group-admin label {
          font-size: 13.5px;
          font-weight: 600;
          color: #1e293b;
        }

        .form-group-admin input, 
        .form-group-admin select, 
        .form-group-admin textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 10px 14px;
          border: 1px solid #cbd5e1;
          border-radius: 9px;
          font-size: 14px;
          outline: none;
          background-color: #f8fafc;
          color: #0f172a;
          transition: all 0.2s;
        }

        .form-group-admin input:focus, 
        .form-group-admin select:focus, 
        .form-group-admin textarea:focus {
          border-color: #2563eb;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
        }

        /* File Upload */
        .image-upload-wrapper {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .file-upload-input {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          border: 0;
        }

        .file-upload-label {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 13px;
          background: #f8fafc;
          border: 2px dashed #cbd5e1;
          border-radius: 10px;
          cursor: pointer;
          font-size: 13.5px;
          font-weight: 600;
          color: #2563eb;
          transition: all 0.2s;
        }

        .file-upload-label:hover {
          background: #eff6ff;
          border-color: #2563eb;
        }

        .file-preview-indicator {
          font-size: 12px;
          color: #64748b;
          font-style: italic;
        }

        .modal-actions-wrapper {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          border-top: 1px solid #f1f5f9;
          padding-top: 20px;
          margin-top: 6px;
        }

        /* Modal Sizing & Alignment */
        .lab-edit-modal {
          max-width: 600px !important;
          width: min(600px, calc(100vw - 48px)) !important;
          max-height: calc(100vh - 64px) !important;
          overflow-y: auto !important;
          background: #ffffff !important;
          color: #0f172a !important;
        }

        .large-modal {
          max-width: 960px !important;
          width: min(960px, calc(100vw - 48px)) !important;
          max-height: calc(100vh - 64px) !important;
          overflow-y: auto !important;
          background: #ffffff !important;
          color: #0f172a !important;
        }

        .equipment-modal-body {
          display: grid;
          grid-template-columns: 240px 1fr;
          gap: 20px;
          align-items: flex-start;
          padding: 4px;
        }

        .equipment-inventory-section {
          width: 240px;
          min-width: 240px;
          max-width: 240px;
          flex-shrink: 0;
        }

        .add-equipment-form-section {
          flex: 1;
          min-width: 0;
        }

        @media (max-width: 1024px) and (min-width: 769px) {
          .equipment-modal-body {
            grid-template-columns: 3fr 7fr;
            gap: 16px;
          }
          .equipment-inventory-section {
            width: 100%;
            min-width: 0;
            max-width: none;
          }
        }

        @media (max-width: 768px) {
          .equipment-modal-body {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .equipment-inventory-section {
            width: 100%;
            min-width: 0;
            max-width: none;
          }
        }

        .inventory-header {
          margin: 0 0 16px 0;
          font-size: 15px;
          font-weight: 700;
          color: #111827;
          padding-bottom: 8px;
          border-bottom: 2px solid #f3f4f6;
        }

        .no-equipments-banner {
          padding: 40px 16px;
          text-align: center;
          background: #f9fafb;
          border-radius: 12px;
          border: 1px solid #f3f4f6;
          color: #9ca3af;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }

        .no-equipments-banner p {
          margin: 0;
          font-size: 13.5px;
        }

        .equipment-manage-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
          max-height: 480px;
          overflow-y: auto;
          padding-right: 6px;
        }

        .equip-item-row {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 14px;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          position: relative;
          transition: border-color 0.2s;
        }

        .equip-item-row:hover {
          border-color: #cbd5e1;
        }

        .equip-item-preview {
          width: 60px;
          height: 60px;
          border-radius: 8px;
          background: #f3f4f6;
          overflow: hidden;
          flex-shrink: 0;
        }

        .equip-item-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .placeholder-icon {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #cbd5e1;
        }

        .equip-item-details {
          flex: 1;
          padding-right: 28px;
        }

        .equip-name {
          margin: 0;
          font-size: 14px;
          font-weight: 700;
          color: #111827;
        }

        .equip-desc {
          margin: 4px 0 0 0;
          font-size: 12px;
          color: #6b7280;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .equip-specs-tag {
          margin-top: 6px;
          font-size: 11px;
          color: #4b5563;
          background: #f3f4f6;
          padding: 4px 8px;
          border-radius: 6px;
          display: inline-block;
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .delete-equip-btn {
          position: absolute;
          top: 14px;
          right: 14px;
          color: #9ca3af;
          border: none;
          background: transparent;
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          transition: all 0.2s;
        }

        .delete-equip-btn:hover {
          color: #ef4444;
          background: #fee2e2;
        }

        .equipment-input-form {
          display: flex;
          flex-direction: column;
          background: #f8fafc;
          padding: 20px;
          border-radius: 12px;
          border: 1px solid #cbd5e1;
        }

        .equip-desc-textarea {
          height: 80px !important;
          resize: vertical;
        }

        .equip-specs-textarea {
          height: 100px !important;
          resize: vertical;
        }

        .add-equip-submit {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 6px;
        }

        /* GeoTag Modal Layout */
        .geotag-modal-container {
          max-width: 1040px !important;
          width: min(1040px, calc(100vw - 40px)) !important;
        }

        .geotag-modal-grid {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 24px;
          align-items: flex-start;
        }

        @media (max-width: 860px) {
          .geotag-modal-grid {
            grid-template-columns: 1fr;
          }
        }

        .geotag-gallery-pane {
          min-width: 0;
        }

        .geotag-cards-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
          max-height: 520px;
          overflow-y: auto;
          padding-right: 6px;
        }

        .geotag-item-card {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 14px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          transition: all 0.2s ease;
        }

        .geotag-item-card:hover {
          border-color: #cbd5e1;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .geotag-img-wrap {
          position: relative;
          width: 110px;
          height: 85px;
          border-radius: 8px;
          overflow: hidden;
          background: #f1f5f9;
          flex-shrink: 0;
        }

        .geotag-thumb-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .geotag-view-full-btn {
          position: absolute;
          bottom: 4px;
          right: 4px;
          background: rgba(15, 23, 42, 0.75);
          color: #ffffff;
          padding: 3px 5px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          text-decoration: none;
          transition: background 0.15s;
        }

        .geotag-view-full-btn:hover {
          background: #2563eb;
        }

        .geotag-info-wrap {
          flex: 1;
          min-width: 0;
        }

        .geotag-caption-title {
          margin: 0;
          font-size: 14.5px;
          font-weight: 700;
          color: #0f172a;
          word-break: break-word;
        }

        .geotag-delete-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 5px 9px;
          background: #fee2e2;
          color: #dc2626;
          border: 1px solid #fecaca;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s ease;
          flex-shrink: 0;
        }

        .geotag-delete-btn:hover {
          background: #dc2626;
          color: #ffffff;
          border-color: #dc2626;
        }

        .geotag-meta-details {
          margin-top: 8px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .geotag-meta-row {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.8rem;
          color: #475569;
        }

        .coordinates-row {
          color: #0369a1;
          font-weight: 600;
          font-family: monospace;
          font-size: 0.775rem;
        }

        .location-row {
          color: #15803d;
          font-weight: 500;
        }

        .geotag-date-text {
          font-size: 0.725rem;
          color: #94a3b8;
          margin-top: 2px;
        }

        .geotag-upload-pane {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 18px;
        }

        .geotag-file-dropzone {
          display: block;
          border: 2px dashed #93c5fd;
          background: #ffffff;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .geotag-file-dropzone:hover {
          border-color: #2563eb;
          background: #eff6ff;
        }
        `
      }} />
    </div>
  );
}
