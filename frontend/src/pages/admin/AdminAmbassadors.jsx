import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  Award, Plus, Trash2, Edit2, Eye, EyeOff, Upload, Search, 
  Sparkles, GraduationCap, School, Mail, RefreshCw, 
  LayoutGrid, List, CheckCircle, AlertCircle, X, UserCheck, 
  Image as ImageIcon
} from "lucide-react";
import API_BASE_URL, { VERIFY_BASE_URL } from "../../config/api";
import Modal from "../../components/ui/Modal";
import "./AdminAmbassadors.css";

const PRESET_ROLES = [
  "Lead Student Ambassador",
  "Technical Ambassador",
  "Innovation Ambassador",
  "Digital & Media Ambassador",
  "Outreach Ambassador"
];

const PRESET_DEPTS = [
  "Artificial Intelligence & Data Science",
  "Electronics and Communication Engineering",
  "Mechanical Engineering",
  "Computer Science and Engineering",
  "Information Technology",
  "Electrical and Electronics Engineering",
  "Biotechnology",
  "Civil Engineering"
];

const QUICK_TAGS = [
  "AI & Machine Learning",
  "IoT & Embedded Systems",
  "Robotics",
  "3D Printing & CAD",
  "CNC Fabrication",
  "Rapid Prototyping",
  "Product Design",
  "Full Stack Development",
  "Idea Lab Outreach",
  "Hackathons"
];

export default function AdminAmbassadors() {
  const [ambassadors, setAmbassadors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"

  // Filter & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDept, setFilterDept] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");

  // Modal & Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAmbassador, setEditingAmbassador] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [role, setRole] = useState("Lead Student Ambassador");
  const [year, setYear] = useState("Final Year B.Tech");
  const [dept, setDept] = useState("Artificial Intelligence & Data Science");
  const [college, setCollege] = useState("Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College");
  const [email, setEmail] = useState("");
  const [domainsInput, setDomainsInput] = useState("AI & Machine Learning, Idea Lab Outreach, Hackathons");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  // Delete Confirmation
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const getMediaUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `${VERIFY_BASE_URL}${url}`;
  };

  const fetchAmbassadors = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/ambassadors/list.php?all=true&t=${Date.now()}`);
      const data = await res.json();
      if (data && data.status === "success") {
        setAmbassadors(data.data || []);
      } else {
        showToast(data?.message || "Failed to load ambassadors", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Network error loading ambassadors", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAmbassadors();
  }, []);

  const resetForm = () => {
    setEditingAmbassador(null);
    setName("");
    setRole("Lead Student Ambassador");
    setYear("Final Year B.Tech");
    setDept("Artificial Intelligence & Data Science");
    setCollege("Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College");
    setEmail("");
    setDomainsInput("AI & Machine Learning, Idea Lab Outreach, Hackathons");
    setDisplayOrder(ambassadors.length + 1);
    setIsActive(true);
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (ambassador) => {
    setEditingAmbassador(ambassador);
    setName(ambassador.name || "");
    setRole(ambassador.role || "Student Ambassador");
    setYear(ambassador.year || "");
    setDept(ambassador.dept || "Artificial Intelligence & Data Science");
    setCollege(ambassador.college || "Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College");
    setEmail(ambassador.email || "");
    setDomainsInput(Array.isArray(ambassador.domains) ? ambassador.domains.join(", ") : "");
    setDisplayOrder(ambassador.display_order ?? 0);
    setIsActive(ambassador.is_active === 1);
    setPhotoFile(null);
    setPhotoPreview(ambassador.image_url ? getMediaUrl(ambassador.image_url) : null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setIsModalOpen(true);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        showToast("Please choose a valid image file (JPG, PNG, WEBP)", "error");
        return;
      }
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleAddTagPill = (tag) => {
    const current = domainsInput
      .split(",")
      .map(t => t.trim())
      .filter(Boolean);
    if (!current.includes(tag)) {
      current.push(tag);
      setDomainsInput(current.join(", "));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Ambassador name is required.", "error");
      return;
    }
    if (!dept.trim()) {
      showToast("Department is required.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      if (editingAmbassador) {
        formData.append("id", editingAmbassador.id);
      }
      formData.append("name", name.trim());
      formData.append("role", role.trim());
      formData.append("year", year.trim());
      formData.append("dept", dept.trim());
      formData.append("college", college.trim());
      formData.append("email", email.trim());
      formData.append("domains", domainsInput);
      formData.append("display_order", displayOrder);
      formData.append("is_active", isActive ? 1 : 0);

      if (photoFile) {
        formData.append("photo", photoFile);
      }

      const endpoint = editingAmbassador
        ? `${API_BASE_URL}/api/ambassadors/update.php`
        : `${API_BASE_URL}/api/ambassadors/create.php`;

      const res = await fetch(endpoint, {
        method: "POST",
        body: formData
      });

      const data = await res.json();
      if (data && data.status === "success") {
        showToast(
          editingAmbassador
            ? "Ambassador updated successfully!"
            : "Ambassador created successfully!"
        );
        setIsModalOpen(false);
        resetForm();
        fetchAmbassadors();
      } else {
        showToast(data?.message || "Failed to save ambassador.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error saving ambassador. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (ambassador) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/ambassadors/toggle.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: ambassador.id })
      });
      const data = await res.json();
      if (data && data.status === "success") {
        setAmbassadors(prev =>
          prev.map(a =>
            a.id === ambassador.id ? { ...a, is_active: data.is_active } : a
          )
        );
        showToast(`Ambassador ${data.is_active === 1 ? "activated" : "hidden"}`);
      } else {
        showToast(data?.message || "Failed to update status", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error toggling status", "error");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/ambassadors/delete.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteId })
      });
      const data = await res.json();
      if (data && data.status === "success") {
        setAmbassadors(prev => prev.filter(a => a.id !== deleteId));
        showToast("Ambassador deleted successfully.");
        setDeleteId(null);
      } else {
        showToast(data?.message || "Failed to delete ambassador", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error deleting ambassador", "error");
    } finally {
      setDeleting(false);
    }
  };

  // Helper for initials
  const getInitials = (fullName) => {
    if (!fullName) return "AM";
    const parts = fullName.trim().split(" ");
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Filtered Ambassadors
  const filteredAmbassadors = useMemo(() => {
    return ambassadors.filter(a => {
      const matchSearch =
        a.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.dept?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (Array.isArray(a.domains) && a.domains.some(d => d.toLowerCase().includes(searchTerm.toLowerCase())));

      const matchDept = filterDept === "ALL" || a.dept === filterDept;

      const matchStatus =
        filterStatus === "ALL" ||
        (filterStatus === "ACTIVE" && a.is_active === 1) ||
        (filterStatus === "INACTIVE" && a.is_active === 0);

      return matchSearch && matchDept && matchStatus;
    });
  }, [ambassadors, searchTerm, filterDept, filterStatus]);

  // Unique Depts for filtering
  const existingDepts = useMemo(() => {
    const list = Array.from(new Set(ambassadors.map(a => a.dept).filter(Boolean)));
    return ["ALL", ...list];
  }, [ambassadors]);

  const activeCount = ambassadors.filter(a => a.is_active === 1).length;

  return (
    <div className="admin-ambassadors-container">
      {/* Toast Notification */}
      {toast && (
        <div className={`admin-toast ${toast.type}`}>
          {toast.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="admin-ambassadors-header">
        <div className="admin-ambassadors-title-area">
          <h1>
            <Award className="admin-ambassadors-title-icon" size={32} />
            Ambassadors Management
          </h1>
          <p>
            Upload photos, manage profiles, and highlight student ambassadors leading the AICTE IDEA Lab.
          </p>
        </div>

        <div className="admin-ambassadors-actions">
          <button className="btn-outline" onClick={fetchAmbassadors} title="Refresh list">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <div className="view-toggle-group">
            <button
              className={`view-toggle-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
              title="Cards Grid View"
            >
              <LayoutGrid size={17} />
            </button>
            <button
              className={`view-toggle-btn ${viewMode === "table" ? "active" : ""}`}
              onClick={() => setViewMode("table")}
              title="Table View"
            >
              <List size={17} />
            </button>
          </div>

          <button className="btn-primary" onClick={handleOpenAddModal}>
            <Plus size={18} />
            Add Ambassador
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="ambassadors-stats-grid">
        <div className="ambassadors-stat-card">
          <div className="stat-icon-wrapper stat-icon-blue">
            <UserCheck size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-number">{ambassadors.length}</span>
            <span className="stat-label">Total Ambassadors</span>
          </div>
        </div>

        <div className="ambassadors-stat-card">
          <div className="stat-icon-wrapper stat-icon-emerald">
            <Eye size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-number">{activeCount}</span>
            <span className="stat-label">Active on Landing Page</span>
          </div>
        </div>

        <div className="ambassadors-stat-card">
          <div className="stat-icon-wrapper stat-icon-amber">
            <GraduationCap size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-number">{existingDepts.filter(d => d !== "ALL").length}</span>
            <span className="stat-label">Departments Represented</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="admin-ambassadors-controls">
        <div className="search-input-wrapper">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, role, department, or skill..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
        >
          <option value="ALL">All Departments</option>
          {existingDepts.filter(d => d !== "ALL").map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        <select
          className="filter-select"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active Only</option>
          <option value="INACTIVE">Hidden Only</option>
        </select>
      </div>

      {/* Main Content: Cards Grid or Table */}
      {loading ? (
        <div className="admin-empty-state">
          <RefreshCw size={36} className="animate-spin" style={{ color: "#2563eb", margin: "0 auto 12px" }} />
          <h3>Loading Ambassadors...</h3>
        </div>
      ) : filteredAmbassadors.length === 0 ? (
        <div className="admin-empty-state">
          <Award size={48} style={{ color: "#94a3b8", margin: "0 auto 12px" }} />
          <h3>No Ambassadors Found</h3>
          <p>Get started by clicking the "Add Ambassador" button above to upload new ambassadors.</p>
          <button className="btn-primary" onClick={handleOpenAddModal} style={{ margin: "0 auto" }}>
            <Plus size={16} /> Add First Ambassador
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW WITH LARGE PROMINENT PORTRAIT PHOTOS */
        <div className="admin-cards-grid">
          {filteredAmbassadors.map((ambassador) => {
            const hasPhoto = Boolean(ambassador.image_url);
            const photoSrc = hasPhoto ? getMediaUrl(ambassador.image_url) : null;
            return (
              <div 
                key={ambassador.id} 
                className={`admin-ambassador-card ${ambassador.is_active === 0 ? "inactive" : ""}`}
              >
                {/* Large Portrait Photo Frame */}
                <div className="admin-ambassador-card-photo-wrapper">
                  {photoSrc ? (
                    <>
                      <img src={photoSrc} alt={ambassador.name} className="admin-card-photo" />
                      <div className="admin-photo-overlay" />
                    </>
                  ) : (
                    <div className="admin-photo-fallback">
                      <div className="fallback-initials-bubble">
                        {getInitials(ambassador.name)}
                      </div>
                    </div>
                  )}

                  <div className="admin-card-role-chip">
                    <Sparkles size={12} />
                    <span>{ambassador.role}</span>
                  </div>
                </div>

                {/* Gold Bar Divider */}
                <div className="admin-card-gold-bar" />

                {/* Card Body */}
                <div className="admin-card-body">
                  <h3 className="admin-card-name">{ambassador.name}</h3>
                  <div className="admin-card-year">{ambassador.year || "Student Ambassador"}</div>

                  <div className="admin-card-meta">
                    <div className="admin-meta-row">
                      <GraduationCap size={15} />
                      <span>{ambassador.dept}</span>
                    </div>
                    <div className="admin-meta-row">
                      <School size={15} />
                      <span>{ambassador.college}</span>
                    </div>
                    {ambassador.email && (
                      <div className="admin-meta-row">
                        <Mail size={15} />
                        <span>{ambassador.email}</span>
                      </div>
                    )}
                  </div>

                  <div className="admin-card-tags">
                    {Array.isArray(ambassador.domains) && ambassador.domains.map((tag, i) => (
                      <span key={i} className="admin-card-tag">{tag}</span>
                    ))}
                  </div>

                  <div className="admin-card-actions">
                    <span className={`admin-status-pill ${ambassador.is_active === 1 ? "status-active" : "status-inactive"}`}>
                      {ambassador.is_active === 1 ? "Visible on Landing" : "Hidden"}
                    </span>

                    <div className="card-action-btn-group">
                      <button
                        className="icon-action-btn"
                        onClick={() => handleToggleActive(ambassador)}
                        title={ambassador.is_active === 1 ? "Hide from landing page" : "Show on landing page"}
                      >
                        {ambassador.is_active === 1 ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>

                      <button
                        className="icon-action-btn"
                        onClick={() => handleOpenEditModal(ambassador)}
                        title="Edit ambassador details"
                      >
                        <Edit2 size={16} />
                      </button>

                      <button
                        className="icon-action-btn delete"
                        onClick={() => setDeleteId(ambassador.id)}
                        title="Delete ambassador"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="admin-table-wrapper">
          <table className="admin-ambassadors-table">
            <thead>
              <tr>
                <th>Ambassador</th>
                <th>Role & Level</th>
                <th>Department</th>
                <th>Focus Domains</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAmbassadors.map((ambassador) => {
                const photoSrc = ambassador.image_url ? getMediaUrl(ambassador.image_url) : null;
                return (
                  <tr key={ambassador.id}>
                    <td>
                      <div className="table-ambassador-col">
                        <div className="table-avatar-thumb">
                          {photoSrc ? (
                            <img src={photoSrc} alt={ambassador.name} />
                          ) : (
                            getInitials(ambassador.name)
                          )}
                        </div>
                        <div>
                          <strong>{ambassador.name}</strong>
                          <div style={{ fontSize: "0.8rem", color: "#64748b" }}>{ambassador.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: "#1e3a8a" }}>{ambassador.role}</div>
                      <div style={{ fontSize: "0.8rem", color: "#d97706" }}>{ambassador.year}</div>
                    </td>
                    <td>{ambassador.dept}</td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", maxWidth: "260px" }}>
                        {Array.isArray(ambassador.domains) && ambassador.domains.slice(0, 3).map((tag, i) => (
                          <span key={i} className="admin-card-tag">{tag}</span>
                        ))}
                        {Array.isArray(ambassador.domains) && ambassador.domains.length > 3 && (
                          <span className="admin-card-tag">+{ambassador.domains.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`admin-status-pill ${ambassador.is_active === 1 ? "status-active" : "status-inactive"}`}>
                        {ambassador.is_active === 1 ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div className="card-action-btn-group" style={{ justifyContent: "flex-end" }}>
                        <button
                          className="icon-action-btn"
                          onClick={() => handleToggleActive(ambassador)}
                          title="Toggle visibility"
                        >
                          {ambassador.is_active === 1 ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                        <button
                          className="icon-action-btn"
                          onClick={() => handleOpenEditModal(ambassador)}
                          title="Edit"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          className="icon-action-btn delete"
                          onClick={() => setDeleteId(ambassador.id)}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <Modal
          onClose={() => !submitting && setIsModalOpen(false)}
          title={editingAmbassador ? "Edit Ambassador Profile" : "Add New Ambassador"}
          hideDefaultClose
          style={{ width: "680px", maxWidth: "95vw" }}
        >
          <form onSubmit={handleSubmit} className="ambassador-modal-form">
            {/* Photo Upload Section */}
            <div className="photo-upload-section">
              <div className="photo-preview-box">
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" />
                ) : (
                  <ImageIcon size={32} />
                )}
              </div>

              <div className="photo-upload-controls">
                <h4>Ambassador Profile Photo</h4>
                <p>Upload a clear portrait or headshot (JPG, PNG, or WEBP). Square or portrait recommended.</p>
                
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  onChange={handlePhotoChange}
                  style={{ display: "none" }}
                />

                <div className="photo-upload-btn-row">
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={15} />
                    {photoPreview ? "Change Photo" : "Upload Photo"}
                  </button>

                  {photoPreview && (
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        setPhotoFile(null);
                        setPhotoPreview(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      style={{ color: "#dc2626" }}
                    >
                      <X size={15} /> Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="form-grid-2">
              <div className="form-group">
                <label>
                  Full Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. RAGUL N"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  Academic Year / Degree
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. FINAL YEAR B.TECH"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                Ambassador Role / Title <span className="required">*</span>
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Lead Student Ambassador"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              />
              <div className="role-chips-preset">
                {PRESET_ROLES.map(r => (
                  <button
                    key={r}
                    type="button"
                    className={`preset-chip-btn ${role === r ? "active" : ""}`}
                    onClick={() => setRole(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>
                  Department <span className="required">*</span>
                </label>
                <select
                  className="form-select"
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  required
                >
                  {PRESET_DEPTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Official Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="e.g. vh13872@velhightech.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>College / Institution</label>
              <input
                type="text"
                className="form-input"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Domains & Focus Areas (comma-separated)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. AI & Machine Learning, Idea Lab Outreach, Hackathons"
                value={domainsInput}
                onChange={(e) => setDomainsInput(e.target.value)}
              />
              <div className="role-chips-preset">
                <span style={{ fontSize: "0.74rem", color: "#64748b", alignSelf: "center" }}>Quick Add:</span>
                {QUICK_TAGS.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    className="preset-chip-btn"
                    onClick={() => handleAddTagPill(tag)}
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Display Order</label>
                <input
                  type="number"
                  className="form-input"
                  min="0"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 0)}
                />
              </div>

              <div className="switch-toggle-row" style={{ marginTop: "24px" }}>
                <label htmlFor="isActiveToggle">Visible on Public Landing Page</label>
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "12px", borderTop: "1px solid #e2e8f0", paddingTop: "18px" }}>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setIsModalOpen(false)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  editingAmbassador ? "Update Ambassador" : "Save Ambassador"
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {Boolean(deleteId) && (
        <Modal
          onClose={() => !deleting && setDeleteId(null)}
          title="Confirm Deletion"
          hideDefaultClose
          style={{ width: "450px", maxWidth: "90vw" }}
        >
          <div style={{ padding: "6px 0" }}>
            <p style={{ color: "#475569", margin: "0 0 24px 0", fontSize: "0.95rem", lineHeight: "1.5" }}>
              Are you sure you want to delete this ambassador? This will permanently remove their profile and uploaded photo.
            </p>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setDeleteId(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                style={{ background: "#dc2626", borderColor: "#dc2626" }}
              >
                {deleting ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
