import React, { useState, useEffect, useRef } from "react";
import { 
  Video, Plus, Trash2, Eye, EyeOff, Upload, Link, 
  Clock, CheckCircle, AlertCircle, RefreshCw, Film, 
  FileCheck, Play, Sparkles, ExternalLink, Heart,
  MessageSquare, User, X, BarChart3, LayoutGrid, Calendar
} from "lucide-react";
import API_BASE_URL, { VERIFY_BASE_URL } from "../../config/api";
import Modal from "../../components/ui/Modal";
import "./AdminVlog.css";

export default function AdminVlog() {
  const [vlogs, setVlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  // Form states
  const [sourceMode, setSourceMode] = useState("file"); // "file" | "url"
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [duration, setDuration] = useState("");
  const [selectedVideoFile, setSelectedVideoFile] = useState(null);
  const [selectedThumbFile, setSelectedThumbFile] = useState(null);

  // Comments moderation modal state
  const [selectedVlogComments, setSelectedVlogComments] = useState(null);
  const [commentsList, setCommentsList] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);

  // Admin section view: "vlogs" | "dashboard"
  const [activeAdminTab, setActiveAdminTab] = useState("vlogs");
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  const videoInputRef = useRef(null);
  const thumbInputRef = useRef(null);

  const MAX_VIDEO_SIZE = 500 * 1024 * 1024; // 500MB

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  const fetchVlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/vlogs/list.php?all=true&t=${Date.now()}`);
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        const cleanMsg = text.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
        showToast(cleanMsg || `Failed to load vlogs (${res.status})`, "error");
        return;
      }
      if (data.status === "success") {
        setVlogs(data.data || []);
      } else {
        showToast(data.message || "Failed to load vlogs", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Network error loading vlogs", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVlogs();
  }, []);

  const resetForm = () => {
    setTitle("");
    setCaption("");
    setVideoUrlInput("");
    setDuration("");
    setSelectedVideoFile(null);
    setSelectedThumbFile(null);
    setSourceMode("file");
    if (videoInputRef.current) videoInputRef.current.value = "";
    if (thumbInputRef.current) thumbInputRef.current.value = "";
  };

  const handleOpenModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast("Please enter a vlog title.", "error");
      return;
    }

    if (sourceMode === "file" && !selectedVideoFile) {
      showToast("Please select a video file to upload.", "error");
      return;
    }

    if (sourceMode === "url" && !videoUrlInput.trim()) {
      showToast("Please enter a valid video link.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("caption", caption.trim());
      formData.append("duration", duration.trim());

      if (sourceMode === "file" && selectedVideoFile) {
        formData.append("video_file", selectedVideoFile);
      } else if (sourceMode === "url") {
        formData.append("video_url", videoUrlInput.trim());
      }

      if (selectedThumbFile) {
        formData.append("thumbnail_file", selectedThumbFile);
      }

      const res = await fetch(`${API_BASE_URL}/api/vlogs/create.php`, {
        method: "POST",
        body: formData,
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        const cleanMsg = text.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
        showToast(cleanMsg || `Server responded with error status ${res.status}`, "error");
        return;
      }

      if (data.status === "success") {
        showToast("Vlog uploaded successfully!");
        setIsModalOpen(false);
        resetForm();
        fetchVlogs();
      } else {
        showToast(data.message || "Upload failed", "error");
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || "An error occurred while uploading.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/vlogs/toggle.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.status === "success") {
        showToast(data.message || "Visibility updated!");
        setVlogs(prev => prev.map(v => v.id === id ? { ...v, is_active: v.is_active == 1 ? 0 : 1 } : v));
      } else {
        showToast(data.message || "Toggle failed", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to update visibility", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this vlog? This will permanently remove the video.")) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/vlogs/delete.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.status === "success") {
        showToast("Vlog deleted successfully!");
        setVlogs(prev => prev.filter(v => v.id !== id));
      } else {
        showToast(data.message || "Failed to delete vlog", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error deleting vlog", "error");
    }
  };

  const resolveVideoUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }
    return `${VERIFY_BASE_URL}${url}`;
  };

  const fetchDashboardStats = async () => {
    setLoadingDashboard(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/vlogs/dashboard_stats.php?t=${Date.now()}`);
      const text = await res.text();
      const data = JSON.parse(text);
      if (data.status === "success" && data.data) {
        setDashboardStats(data.data);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to load dashboard analytics", "error");
    } finally {
      setLoadingDashboard(false);
    }
  };

  const handleOpenCommentsModal = async (vlog) => {
    setSelectedVlogComments(vlog);
    setLoadingComments(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/vlogs/comments.php?vlog_id=${vlog.id}&t=${Date.now()}`);
      const data = await res.json();
      if (data.status === "success") {
        setCommentsList(data.data || []);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to load comments", "error");
    } finally {
      setLoadingComments(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Permanently delete this comment?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/vlogs/comments.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", id: commentId })
      });
      const data = await res.json();
      if (data.status === "success") {
        setCommentsList(prev => prev.filter(c => c.id !== commentId));
        setVlogs(prev => prev.map(v => v.id === selectedVlogComments.id ? {
          ...v,
          comments_count: data.comments_count
        } : v));
        showToast("Comment removed.");
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to delete comment", "error");
    }
  };

  const activeCount = vlogs.filter(v => v.is_active == 1).length;
  const hiddenCount = vlogs.filter(v => v.is_active == 0).length;
  const totalLikes = vlogs.reduce((acc, v) => acc + (v.likes_count || 0), 0);
  const totalComments = vlogs.reduce((acc, v) => acc + (v.comments_count || 0), 0);

  return (
    <div className="admin-vlog-container">
      {/* Toast Notification */}
      {toast && (
        <div className={`admin-vlog-toast ${toast.type}`}>
          {toast.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="admin-vlog-header">
        <div className="admin-vlog-title-area">
          <h1>
            <Video size={28} color="#2563eb" /> Vlog Management
          </h1>
          <p>Upload and manage video logs displayed in the public AICTE IDEA Lab landing page.</p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button 
            type="button" 
            onClick={fetchVlogs} 
            className="admin-vlog-action-btn"
            style={{ padding: "10px 14px", borderRadius: "12px" }}
            title="Refresh vlogs"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
          <button 
            type="button" 
            className="admin-vlog-create-btn"
            onClick={handleOpenModal}
          >
            <Plus size={18} /> Upload New Vlog
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="admin-vlog-kpi-grid">
        <div className="admin-vlog-kpi-card">
          <div className="admin-vlog-kpi-icon" style={{ backgroundColor: "rgba(37, 99, 235, 0.1)", color: "#2563eb" }}>
            <Film size={24} />
          </div>
          <div className="admin-vlog-kpi-info">
            <h4>Total Vlogs</h4>
            <span>{vlogs.length}</span>
          </div>
        </div>

        <div className="admin-vlog-kpi-card">
          <div className="admin-vlog-kpi-icon" style={{ backgroundColor: "rgba(16, 185, 129, 0.1)", color: "#059669" }}>
            <CheckCircle size={24} />
          </div>
          <div className="admin-vlog-kpi-info">
            <h4>Live on Landing Page</h4>
            <span>{activeCount}</span>
          </div>
        </div>

        <div className="admin-vlog-kpi-card">
          <div className="admin-vlog-kpi-icon" style={{ backgroundColor: "rgba(239, 68, 68, 0.1)", color: "#ef4444" }}>
            <Heart size={24} fill="#ef4444" />
          </div>
          <div className="admin-vlog-kpi-info">
            <h4>Total Likes</h4>
            <span>{totalLikes}</span>
          </div>
        </div>

        <div className="admin-vlog-kpi-card">
          <div className="admin-vlog-kpi-icon" style={{ backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#2563eb" }}>
            <MessageSquare size={24} />
          </div>
          <div className="admin-vlog-kpi-info">
            <h4>Total Comments</h4>
            <span>{totalComments}</span>
          </div>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="admin-vlog-tabs">
        <button
          type="button"
          className={`admin-vlog-tab-pill ${activeAdminTab === "vlogs" ? "active" : ""}`}
          onClick={() => setActiveAdminTab("vlogs")}
        >
          <Film size={17} /> Vlogs Manager ({vlogs.length})
        </button>
        <button
          type="button"
          className={`admin-vlog-tab-pill ${activeAdminTab === "dashboard" ? "active" : ""}`}
          onClick={() => {
            setActiveAdminTab("dashboard");
            fetchDashboardStats();
          }}
        >
          <BarChart3 size={17} /> Engagement Dashboard
        </button>
      </div>

      {/* Vlogs Content Area vs Dashboard Content Area */}
      {activeAdminTab === "dashboard" ? (
        /* ==========================================================================
           ENGAGEMENT DASHBOARD (INSIDE ADMIN PORTAL)
           ========================================================================== */
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {loadingDashboard ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#64748b" }}>
              <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full" />
              <p style={{ marginTop: "12px", fontSize: "14px", fontWeight: "600" }}>Loading Dashboard Analytics...</p>
            </div>
          ) : (
            <>
              {/* Vlogs Breakdown Table */}
              <div className="admin-dash-section">
                <div className="admin-dash-section-header">
                  <h3>Vlogs Performance Overview</h3>
                  <button
                    type="button"
                    onClick={fetchDashboardStats}
                    className="admin-vlog-action-btn"
                    style={{ padding: "8px 14px" }}
                  >
                    <RefreshCw size={14} className={loadingDashboard ? "animate-spin" : ""} /> Refresh Data
                  </button>
                </div>

                <div className="reels-table-wrapper">
                  <table className="reels-dash-table">
                    <thead>
                      <tr>
                        <th>Vlog Title</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Likes</th>
                        <th>Comments</th>
                        <th>Created</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardStats?.vlogs_summary?.map((vlogItem, idx) => (
                        <tr key={vlogItem.id}>
                          <td>
                            <div className="reels-table-title-cell">
                              <span className="reels-table-badge">#{idx + 1}</span>
                              <span className="reels-table-title">{vlogItem.title}</span>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontSize: "0.78rem", color: "#64748b", textTransform: "uppercase", fontWeight: "700" }}>
                              {vlogItem.video_type}
                            </span>
                          </td>
                          <td>
                            <span className="reels-table-status-pill">
                              {vlogItem.is_active == 1 ? "● Live on Site" : "○ Hidden"}
                            </span>
                          </td>
                          <td>
                            <span className="reels-table-stat-item likes">
                              <Heart size={14} fill="#ef4444" color="#ef4444" />
                              {vlogItem.likes_count}
                            </span>
                          </td>
                          <td>
                            <span className="reels-table-stat-item comments">
                              <MessageSquare size={14} color="#3b82f6" />
                              {vlogItem.comments_count}
                            </span>
                          </td>
                          <td style={{ color: "#64748b", fontSize: "0.85rem" }}>
                            {vlogItem.created_at ? new Date(vlogItem.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="reels-table-view-btn"
                              onClick={() => {
                                const vlogObj = vlogs.find(v => v.id === vlogItem.id) || vlogItem;
                                handleOpenCommentsModal(vlogObj);
                              }}
                            >
                              Moderate Comments ({vlogItem.comments_count})
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Community Comments Feed with Moderate/Delete button */}
              <div className="admin-dash-section">
                <div className="admin-dash-section-header">
                  <h3>Recent Community Comments Feed</h3>
                  <span className="reels-dash-count-tag">
                    {dashboardStats?.recent_comments?.length || 0} logged
                  </span>
                </div>

                {dashboardStats?.recent_comments?.length === 0 ? (
                  <div className="reels-no-comments-dash">
                    <MessageSquare size={36} color="#cbd5e1" />
                    <p>No comments logged yet. When viewers comment on vlogs, they will appear here in real-time.</p>
                  </div>
                ) : (
                  <div className="reels-dash-comments-list">
                    {dashboardStats?.recent_comments?.map((rc) => (
                      <div key={rc.id} className="reels-dash-comment-item" style={{ justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", flex: 1, minWidth: 0 }}>
                          <div className="reels-dash-comment-avatar">
                            {rc.author_name ? rc.author_name.charAt(0).toUpperCase() : "U"}
                          </div>
                          <div className="reels-dash-comment-body">
                            <div className="reels-dash-comment-meta">
                              <span className="reels-dash-author">{rc.author_name}</span>
                              <span className="reels-dash-on">on <strong>{rc.vlog_title}</strong></span>
                              <span className="reels-dash-time">• {rc.created_at ? new Date(rc.created_at).toLocaleString() : ""}</span>
                            </div>
                            <p className="reels-dash-comment-text">{rc.comment_text}</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={async () => {
                            await handleDeleteComment(rc.id);
                            fetchDashboardStats();
                          }}
                          className="admin-comment-delete-btn"
                          title="Delete spam comment"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      ) : (
        /* Vlogs Cards Grid */
        loading ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "#64748b" }}>
          <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full" />
          <p style={{ marginTop: "12px", fontSize: "14px", fontWeight: "600" }}>Loading Vlogs...</p>
        </div>
      ) : vlogs.length === 0 ? (
        <div className="admin-vlog-empty">
          <div className="admin-vlog-empty-icon">
            <Video size={36} />
          </div>
          <h3>No Vlogs Uploaded Yet</h3>
          <p>
            The landing page Vlog section is currently waiting for your first upload. Click below to add a video log with title and caption!
          </p>
          <button 
            type="button" 
            className="admin-vlog-create-btn"
            onClick={handleOpenModal}
          >
            <Plus size={18} /> Upload Your First Vlog
          </button>
        </div>
      ) : (
        <div className="admin-vlog-grid">
          {vlogs.map((vlog) => {
            const isFile = vlog.video_type === "file";
            const fullVideoUrl = resolveVideoUrl(vlog.video_url);

            return (
              <div key={vlog.id} className="admin-vlog-card">
                {/* Video Player Box */}
                <div className="admin-vlog-media-box">
                  {fullVideoUrl.includes("youtube.com") || fullVideoUrl.includes("youtu.be") ? (
                    <iframe
                      src={fullVideoUrl.replace("watch?v=", "embed/")}
                      title={vlog.title}
                      style={{ width: "100%", height: "100%", border: "none" }}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={fullVideoUrl}
                      poster={vlog.thumbnail_url ? resolveVideoUrl(vlog.thumbnail_url) : undefined}
                      controls
                      playsInline
                      className="admin-vlog-video"
                    >
                      Your browser does not support video playback.
                    </video>
                  )}
                </div>

                {/* Content & Metadata */}
                <div className="admin-vlog-content">
                  <div className="admin-vlog-top-meta">
                    <span className={`admin-vlog-status-pill ${vlog.is_active == 1 ? "active" : "hidden"}`}>
                      {vlog.is_active == 1 ? "● Live on Site" : "○ Hidden"}
                    </span>
                    <span className="admin-vlog-type-tag">
                      {isFile ? "Uploaded MP4" : "Video URL"}
                    </span>
                  </div>

                  <h3 className="admin-vlog-card-title">{vlog.title}</h3>
                  <p className="admin-vlog-card-caption">
                    {vlog.caption || <span style={{ fontStyle: "italic", color: "#94a3b8" }}>No caption provided.</span>}
                  </p>

                  {/* Metadata Row: Date & Real Engagement */}
                  <div className="admin-vlog-meta-row">
                    <span className="admin-vlog-date-tag">
                      <Calendar size={13} />
                      {vlog.created_at ? new Date(vlog.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : "Just now"}
                    </span>
                    <div className="admin-vlog-stats-group">
                      <span className="admin-vlog-stat-pill likes" title="Total Likes">
                        <Heart size={13} fill="#ef4444" color="#ef4444" /> {vlog.likes_count || 0}
                      </span>
                      <span className="admin-vlog-stat-pill comments" title="Total Comments">
                        <MessageSquare size={13} color="#2563eb" /> {vlog.comments_count || 0}
                      </span>
                    </div>
                  </div>

                  {/* Actions Row: Full-width button strip */}
                  <div className="admin-vlog-actions-row">
                    <button
                      type="button"
                      onClick={() => handleOpenCommentsModal(vlog)}
                      className="admin-vlog-action-btn comments-btn"
                      title="View & moderate comments"
                    >
                      <MessageSquare size={14} /> Comments ({vlog.comments_count || 0})
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(vlog.id)}
                      className="admin-vlog-action-btn toggle-btn"
                      title={vlog.is_active == 1 ? "Hide from landing page" : "Publish to landing page"}
                    >
                      {vlog.is_active == 1 ? <EyeOff size={14} /> : <Eye size={14} />}
                      {vlog.is_active == 1 ? "Hide" : "Publish"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(vlog.id)}
                      className="admin-vlog-action-btn delete-btn"
                      title="Delete this vlog"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}

      {/* Upload New Vlog Modal */}
      {isModalOpen && (
        <Modal
          title="Upload New Vlog"
          onClose={() => !submitting && setIsModalOpen(false)}
          hideDefaultClose
          style={{ maxWidth: "600px" }}
        >
          <form onSubmit={handleSubmit} className="admin-vlog-form">
            {/* Title */}
            <div className="admin-vlog-form-group">
              <label>Vlog Title <span style={{ color: "#ef4444" }}>*</span></label>
              <input
                type="text"
                className="admin-vlog-input"
                placeholder="e.g. 3D Printing & Additive Manufacturing Workshop"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={submitting}
              />
            </div>

            {/* Caption / Description */}
            <div className="admin-vlog-form-group">
              <label>Caption / Description</label>
              <textarea
                className="admin-vlog-textarea"
                placeholder="Describe what this video log showcases (key takeaways, projects demonstrated, students/faculty involved)..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                disabled={submitting}
              />
            </div>

            {/* Video Source Tabs */}
            <div className="admin-vlog-form-group">
              <label>Video Source</label>
              <div className="admin-vlog-tab-row">
                <button
                  type="button"
                  className={`admin-vlog-tab-btn ${sourceMode === "file" ? "active" : ""}`}
                  onClick={() => setSourceMode("file")}
                >
                  <Upload size={15} /> Upload Video File
                </button>
                <button
                  type="button"
                  className={`admin-vlog-tab-btn ${sourceMode === "url" ? "active" : ""}`}
                  onClick={() => setSourceMode("url")}
                >
                  <Link size={15} /> Video Link / Embed
                </button>
              </div>
            </div>

            {/* Video File Upload */}
            {sourceMode === "file" ? (
              <div className="admin-vlog-form-group">
                <div 
                  className={`admin-vlog-dropzone ${selectedVideoFile ? "has-file" : ""}`}
                  onClick={() => videoInputRef.current?.click()}
                >
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/ogg,video/quicktime,video/x-msvideo"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        if (file.size > MAX_VIDEO_SIZE) {
                          showToast(`Selected video is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 500MB.`, "error");
                          e.target.value = "";
                          return;
                        }
                        setSelectedVideoFile(file);
                      }
                    }}
                    disabled={submitting}
                  />
                  <div style={{ color: selectedVideoFile ? "#059669" : "#2563eb" }}>
                    <Upload size={28} />
                  </div>
                  {selectedVideoFile ? (
                    <div>
                      <div style={{ fontWeight: "700", color: "#0f172a", fontSize: "0.95rem" }}>
                        {selectedVideoFile.name}
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "2px" }}>
                        {(selectedVideoFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to upload
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontWeight: "700", color: "#0f172a", fontSize: "0.95rem" }}>
                        Click to select video file
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "2px" }}>
                        Supported formats: MP4, WebM, MOV, AVI (Max 500MB)
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Video URL Input */
              <div className="admin-vlog-form-group">
                <input
                  type="url"
                  className="admin-vlog-input"
                  placeholder="e.g. https://www.youtube.com/watch?v=... or direct MP4 URL"
                  value={videoUrlInput}
                  onChange={(e) => setVideoUrlInput(e.target.value)}
                  disabled={submitting}
                />
                <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                  Paste a direct video link or YouTube watch link.
                </span>
              </div>
            )}

            {/* Optional Thumbnail & Duration in two columns */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div className="admin-vlog-form-group">
                <label>Duration <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: "400" }}>(optional)</span></label>
                <input
                  type="text"
                  className="admin-vlog-input"
                  placeholder="e.g. 05:30"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="admin-vlog-form-group">
                <label>Poster Image <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: "400" }}>(optional)</span></label>
                <input
                  ref={thumbInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="admin-vlog-input"
                  style={{ padding: "7px 10px", fontSize: "0.82rem" }}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setSelectedThumbFile(e.target.files[0]);
                    }
                  }}
                  disabled={submitting}
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid #f1f5f9" }}>
              <button
                type="button"
                className="admin-vlog-action-btn"
                style={{ padding: "9px 18px", fontSize: "0.9rem" }}
                onClick={() => setIsModalOpen(false)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="admin-vlog-create-btn"
                disabled={submitting}
                style={{ opacity: submitting ? 0.7 : 1 }}
              >
                {submitting ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" /> Uploading Video...
                  </>
                ) : (
                  <>
                    <Upload size={16} /> Save & Publish Vlog
                  </>
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Comments Moderation Modal */}
      {selectedVlogComments && (
        <Modal
          title={`Comments: ${selectedVlogComments.title}`}
          onClose={() => setSelectedVlogComments(null)}
          hideDefaultClose
          style={{ maxWidth: "580px" }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxHeight: "420px", overflowY: "auto", padding: "6px 0" }}>
            {loadingComments ? (
              <div style={{ textAlign: "center", padding: "30px 0", color: "#64748b" }}>
                <RefreshCw size={24} className="animate-spin inline-block" />
                <p style={{ marginTop: "8px", fontSize: "14px" }}>Loading comments...</p>
              </div>
            ) : commentsList.length === 0 ? (
              <div style={{ textAlign: "center", padding: "30px 0", color: "#94a3b8" }}>
                <MessageSquare size={32} style={{ margin: "0 auto 8px auto", opacity: 0.5 }} />
                <p style={{ margin: 0, fontWeight: "600" }}>No comments yet for this vlog.</p>
              </div>
            ) : (
              commentsList.map((c) => (
                <div 
                  key={c.id} 
                  style={{ 
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "flex-start", 
                    padding: "10px 14px", 
                    borderRadius: "12px", 
                    backgroundColor: "#f8fafc", 
                    border: "1px solid #e2e8f0" 
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                      <span style={{ fontWeight: "700", color: "#0f172a", fontSize: "0.88rem" }}>{c.author_name}</span>
                      <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                        {c.created_at ? new Date(c.created_at).toLocaleString() : ""}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: "0.85rem", color: "#334155", lineHeight: "1.4" }}>{c.comment_text}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteComment(c.id)}
                    style={{
                      background: "rgba(239, 68, 68, 0.1)",
                      border: "none",
                      color: "#ef4444",
                      padding: "6px 8px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      marginLeft: "10px",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      fontSize: "0.75rem",
                      fontWeight: "700"
                    }}
                    title="Delete this comment"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              ))
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid #f1f5f9" }}>
            <button
              type="button"
              className="admin-vlog-action-btn"
              style={{ padding: "8px 18px", fontSize: "0.9rem" }}
              onClick={() => setSelectedVlogComments(null)}
            >
              Close
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

