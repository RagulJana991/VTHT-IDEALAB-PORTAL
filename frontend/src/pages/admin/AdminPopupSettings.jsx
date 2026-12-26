import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Power, 
  Play, 
  Square, 
  Video, 
  Volume2, 
  FolderPlus, 
  Trash2, 
  CheckCircle, 
  AlertTriangle, 
  Save, 
  RefreshCw, 
  Plus, 
  Layers, 
  Info,
  ExternalLink,
  Upload,
  FileCheck,
  X
} from "lucide-react";
import API_BASE_URL from "../../config/api";
import "./AdminPopupSettings.css";

function AdminPopupSettings() {
  const [popupEnabled, setPopupEnabled] = useState(true);
  const [videoUrl, setVideoUrl] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [customProjects, setCustomProjects] = useState([]);

  // Selected Upload Files State
  const [selectedVideoFile, setSelectedVideoFile] = useState(null);
  const [selectedAudioFile, setSelectedAudioFile] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingMedia, setSavingMedia] = useState(false);
  const [addingProject, setAddingProject] = useState(false);
  
  const [toastMessage, setToastMessage] = useState(null);

  // New project form state
  const [newProj, setNewProj] = useState({
    title: "",
    category: "AI & Innovation",
    lab_name: "IDEA Lab",
    vh_number: ""
  });

  const showToast = (text, type = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch settings from API
  const fetchPopupSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/popup_settings.php`);
      const text = await res.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch (err) {
        console.error("Non-JSON popup settings response:", text);
      }

      if (result && result.status === "success") {
        const s = result.settings || {};
        const isEnabled = s.popup_enabled !== false;
        setPopupEnabled(isEnabled);
        setVideoUrl(s.video_url || "");
        setAudioUrl(s.audio_url || "");
        setCustomProjects(s.custom_projects || []);

        // Also update local storage for fast client fallback
        localStorage.setItem("aicte_popup_disabled", isEnabled ? "false" : "true");
      }
    } catch (err) {
      console.error("Error fetching popup settings:", err);
      // Fallback from localStorage
      const localDisabled = localStorage.getItem("aicte_popup_disabled") === "true";
      setPopupEnabled(!localDisabled);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPopupSettings();
  }, []);

  // Handler: Toggle Stop / Enable Popup in Landing Page
  const handleTogglePopup = async () => {
    const nextState = !popupEnabled;
    setSavingStatus(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/popup_settings.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ popup_enabled: nextState })
      });
      const result = await res.json();
      if (result.status === "success") {
        setPopupEnabled(nextState);
        localStorage.setItem("aicte_popup_disabled", nextState ? "false" : "true");
        showToast(
          nextState 
            ? "Landing page popup enabled successfully!" 
            : "Landing page popup is now STOPPED and hidden from visitors!",
          nextState ? "success" : "warning"
        );
      }
    } catch (err) {
      console.error("Error toggling popup status:", err);
      // Fallback local update
      setPopupEnabled(nextState);
      localStorage.setItem("aicte_popup_disabled", nextState ? "false" : "true");
      showToast(
        nextState 
          ? "Popup enabled locally" 
          : "Popup stopped locally and hidden from landing page", 
        "warning"
      );
    } finally {
      setSavingStatus(false);
    }
  };

  // Handler: Upload & Save Media Files (Video & Audio)
  const handleSaveMedia = async (e) => {
    e.preventDefault();
    setSavingMedia(true);
    try {
      const formData = new FormData();
      if (selectedVideoFile) {
        formData.append("video_file", selectedVideoFile);
      }
      if (selectedAudioFile) {
        formData.append("audio_file", selectedAudioFile);
      }
      formData.append("video_url", videoUrl);
      formData.append("audio_url", audioUrl);

      const res = await fetch(`${API_BASE_URL}/api/popup_settings.php`, {
        method: "POST",
        body: formData
      });
      const result = await res.json();
      if (result.status === "success") {
        if (result.settings) {
          setVideoUrl(result.settings.video_url || "");
          setAudioUrl(result.settings.audio_url || "");
        }
        setSelectedVideoFile(null);
        setSelectedAudioFile(null);
        showToast("Showcase video & background voice audio files uploaded successfully!");
      } else {
        showToast(result.message || "Failed to upload media files", "error");
      }
    } catch (err) {
      console.error("Error uploading media settings:", err);
      showToast("Failed to upload media files", "error");
    } finally {
      setSavingMedia(false);
    }
  };

  // Handler: Add New Project
  const handleAddProjectSubmit = async (e) => {
    e.preventDefault();
    if (!newProj.title.trim()) {
      showToast("Project title is required", "error");
      return;
    }

    setAddingProject(true);
    const newProjectItem = {
      id: `custom-proj-${Date.now()}`,
      title: newProj.title.trim(),
      category: newProj.category.trim() || "AI & Innovation",
      lab_name: newProj.lab_name.trim() || "IDEA Lab",
      vh_number: newProj.vh_number.trim() || "",
      gradient: "linear-gradient(135deg, #2563eb, #7c3aed)"
    };

    const updatedProjectsList = [newProjectItem, ...customProjects];

    try {
      const res = await fetch(`${API_BASE_URL}/api/popup_settings.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ custom_projects: updatedProjectsList })
      });
      const result = await res.json();
      if (result.status === "success") {
        setCustomProjects(updatedProjectsList);
        setNewProj({ title: "", category: "AI & Innovation", lab_name: "IDEA Lab", vh_number: "" });
        showToast("New project added to popup showcase catalog!");
      } else {
        showToast(result.message || "Failed to add project", "error");
      }
    } catch (err) {
      console.error("Error adding project:", err);
      setCustomProjects(updatedProjectsList);
      setNewProj({ title: "", category: "AI & Innovation", lab_name: "IDEA Lab", vh_number: "" });
      showToast("Project added locally to popup showcase", "warning");
    } finally {
      setAddingProject(false);
    }
  };

  // Handler: Delete Custom Project
  const handleDeleteCustomProject = async (id) => {
    const updatedProjectsList = customProjects.filter(p => p.id !== id);
    try {
      const res = await fetch(`${API_BASE_URL}/api/popup_settings.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ custom_projects: updatedProjectsList })
      });
      const result = await res.json();
      if (result.status === "success") {
        setCustomProjects(updatedProjectsList);
        showToast("Project removed from popup catalog!");
      }
    } catch (err) {
      console.error("Error deleting project:", err);
      setCustomProjects(updatedProjectsList);
      showToast("Project removed locally", "warning");
    }
  };

  return (
    <div className="popup-settings-container">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`popup-toast toast-${toastMessage.type}`}>
          <Info size={18} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{toastMessage.text}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            style={{
              background: 'none',
              border: 'none',
              color: 'inherit',
              cursor: 'pointer',
              marginLeft: '8px',
              padding: '2px',
              display: 'flex',
              alignItems: 'center',
              opacity: 0.8
            }}
            title="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="popup-settings-header">
        <div className="popup-brand-badge">
          <Sparkles size={16} />
          <span>LANDING PAGE POPUP CONTROL</span>
        </div>
        <h1>Popup & Showcase Management</h1>
        <p>Control the floating "Project Ongoing" popup button, showcase video & voice narration, and project catalog on the landing page.</p>
      </div>

      {loading ? (
        <div className="popup-loading-box">
          <RefreshCw size={32} className="spin-icon" />
          <p>Loading popup configuration settings...</p>
        </div>
      ) : (
        <div className="popup-settings-content">
          {/* SECTION 1: MASTER POPUP STOP / ENABLE BUTTON */}
          <div className="popup-card stop-popup-card">
            <div className="stop-card-header">
              <div className="stop-icon-box">
                <Power size={28} />
              </div>
              <div>
                <h2>STOP / ENABLE POPUP ON LANDING PAGE</h2>
                <p>Toggle this setting to instantly enable or stop the floating popup on the main portal landing page.</p>
              </div>
            </div>

            <div className="stop-action-wrapper">
              <div className={`status-pill ${popupEnabled ? "status-active" : "status-disabled"}`}>
                <span className="status-dot"></span>
                <span>{popupEnabled ? "POPUP IS ACTIVE (Visible on Landing Page)" : "POPUP IS STOPPED (Hidden from Visitors)"}</span>
              </div>

              <button
                className={`btn-stop-toggle ${popupEnabled ? "btn-stop-active" : "btn-enable-active"}`}
                onClick={handleTogglePopup}
                disabled={savingStatus}
              >
                {savingStatus ? (
                  <>
                    <RefreshCw size={20} className="spin-icon" />
                    <span>Updating Status...</span>
                  </>
                ) : popupEnabled ? (
                  <>
                    <Square size={20} fill="#ffffff" />
                    <span>STOP THE POP UP IN THE LANDING PAGE</span>
                  </>
                ) : (
                  <>
                    <Play size={20} fill="#ffffff" />
                    <span>ENABLE POP UP IN THE LANDING PAGE</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* SECTION 2: SHOWCASE VIDEO & VOICE AUDIO FILE PROVISION */}
          <div className="popup-card media-settings-card">
            <div className="card-title-box">
              <Video size={22} className="accent-icon" />
              <div>
                <h3>PROVISION NEW VIDEO OR VOICE AUDIO FILE</h3>
                <p>Select and upload video files (.mp4, .webm, .mov) or background voice narration audio files (.mp3, .wav).</p>
              </div>
            </div>

            <form onSubmit={handleSaveMedia} className="media-form">
              <div className="form-grid-2">
                {/* VIDEO FILE UPLOAD */}
                <div className="field-group">
                  <label className="field-label">
                    <Video size={16} />
                    <span>Upload New Showcase Video File</span>
                  </label>
                  
                  <div className="file-upload-box">
                    <input
                      type="file"
                      accept="video/*"
                      id="video-file-picker"
                      className="file-picker-input"
                      onChange={(e) => setSelectedVideoFile(e.target.files[0] || null)}
                    />
                    <label htmlFor="video-file-picker" className="file-picker-trigger">
                      <Upload size={22} className="upload-icon" />
                      <div>
                        <strong>{selectedVideoFile ? selectedVideoFile.name : "Choose Video File..."}</strong>
                        <p>{selectedVideoFile ? `${(selectedVideoFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to upload` : "Supports MP4, WEBM, MOV, AVI"}</p>
                      </div>
                    </label>
                  </div>

                  {videoUrl && (
                    <div className="active-file-indicator">
                      <FileCheck size={14} color="#10b981" />
                      <span>Active Video File: <strong>{videoUrl}</strong></span>
                    </div>
                  )}
                </div>

                {/* AUDIO VOICE FILE UPLOAD */}
                <div className="field-group">
                  <label className="field-label">
                    <Volume2 size={16} />
                    <span>Upload Background Voice Audio File</span>
                  </label>

                  <div className="file-upload-box">
                    <input
                      type="file"
                      accept="audio/*"
                      id="audio-file-picker"
                      className="file-picker-input"
                      onChange={(e) => setSelectedAudioFile(e.target.files[0] || null)}
                    />
                    <label htmlFor="audio-file-picker" className="file-picker-trigger">
                      <Upload size={22} className="upload-icon" />
                      <div>
                        <strong>{selectedAudioFile ? selectedAudioFile.name : "Choose Audio File..."}</strong>
                        <p>{selectedAudioFile ? `${(selectedAudioFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to upload` : "Supports MP3, WAV, AAC, OGG"}</p>
                      </div>
                    </label>
                  </div>

                  {audioUrl && (
                    <div className="active-file-indicator">
                      <FileCheck size={14} color="#10b981" />
                      <span>Active Audio File: <strong>{audioUrl}</strong></span>
                    </div>
                  )}
                </div>
              </div>

              <div className="form-submit-row">
                <button type="submit" className="btn-save-media" disabled={savingMedia || (!selectedVideoFile && !selectedAudioFile)}>
                  {savingMedia ? (
                    <>
                      <RefreshCw size={18} className="spin-icon" />
                      <span>Uploading & Saving Media...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={18} />
                      <span>Upload & Apply Media Files</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* SECTION 3: ADD NEW PROJECT PROVISION */}
          <div className="popup-card add-project-card">
            <div className="card-title-box">
              <FolderPlus size={22} className="accent-icon" />
              <div>
                <h3>PROVISION NEW PROJECT FOR POPUP</h3>
                <p>Add new ongoing research & prototype projects to appear inside the floating popup modal.</p>
              </div>
            </div>

            <form onSubmit={handleAddProjectSubmit} className="add-project-form">
              <div className="form-grid-3">
                {/* PROJECT TITLE */}
                <div className="field-group full-width">
                  <label className="field-label">Project Title *</label>
                  <input
                    type="text"
                    className="popup-input"
                    placeholder="Enter full project title (e.g. AI-Powered Smart Solar Maintenance Robot)"
                    value={newProj.title}
                    onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                    required
                  />
                </div>

                {/* CATEGORY */}
                <div className="field-group">
                  <label className="field-label">Category / Domain</label>
                  <input
                    type="text"
                    className="popup-input"
                    placeholder="e.g. AI & Robotics, Drones, IoT"
                    value={newProj.category}
                    onChange={(e) => setNewProj({ ...newProj, category: e.target.value })}
                  />
                </div>

                {/* LAB NAME */}
                <div className="field-group">
                  <label className="field-label">Lab Name</label>
                  <input
                    type="text"
                    className="popup-input"
                    placeholder="e.g. Robotics Lab, AI Lab"
                    value={newProj.lab_name}
                    onChange={(e) => setNewProj({ ...newProj, lab_name: e.target.value })}
                  />
                </div>

                {/* VH NUMBER / REGISTER NO */}
                <div className="field-group">
                  <label className="field-label">VH Number / Lead (Optional)</label>
                  <input
                    type="text"
                    className="popup-input"
                    placeholder="e.g. VH13612"
                    value={newProj.vh_number}
                    onChange={(e) => setNewProj({ ...newProj, vh_number: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-submit-row">
                <button type="submit" className="btn-add-project" disabled={addingProject}>
                  {addingProject ? (
                    <>
                      <RefreshCw size={18} className="spin-icon" />
                      <span>Adding Project...</span>
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      <span>Add New Project</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* CUSTOM PROJECTS LIST */}
            {customProjects.length > 0 && (
              <div className="custom-projects-section">
                <h4 className="custom-list-title">Newly Added Custom Projects ({customProjects.length})</h4>
                <div className="custom-projects-list">
                  {customProjects.map((p) => (
                    <div key={p.id} className="custom-project-item">
                      <div className="custom-proj-info">
                        <span className="custom-proj-badge">{p.category}</span>
                        <h5>{p.title}</h5>
                        <span className="custom-lab-tag">{p.lab_name} {p.vh_number ? `• ${p.vh_number}` : ""}</span>
                      </div>
                      <button
                        className="btn-delete-proj"
                        onClick={() => handleDeleteCustomProject(p.id)}
                        title="Remove project from popup showcase"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPopupSettings;
