import { useState, useEffect, useCallback } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import API_BASE_URL from "../../config/api";
import { Plus, Award, Trash2 } from "lucide-react";

function AdminOutcomes() {
  /* ================= STATE ================= */
  const [fetching, setFetching] = useState(true);
  const [masterAwards, setMasterAwards] = useState([]);
  const [events, setEvents] = useState([]);
  
  const [category, setCategory] = useState("National");
  const [selectedEventId, setSelectedEventId] = useState("");
  const [eventAwards, setEventAwards] = useState([]);
  const [archive, setArchive] = useState([]);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMasterAward, setSelectedMasterAward] = useState(null);
  const [newAwardData, setNewAwardData] = useState({
    rank: "",
    file: null,
  });

  /* ================= FETCH INITIAL DATA ================= */
  useEffect(() => {
    const fetchInitialData = async () => {
      setFetching(true);
      try {
        const eventsRes = await fetch(`${API_BASE_URL}/api/events/list.php`);
        const eventsData = await eventsRes.json();
        if (eventsData.status === "success") setEvents(eventsData.data);

        const masterRes = await fetch(`${API_BASE_URL}/api/awards/list.php`);
        const masterData = await masterRes.json();
        if (masterData.status === "success") setMasterAwards(masterData.data);
      } catch (err) {
        console.error("Error fetching initial data:", err);
      } finally {
        setFetching(false);
      }
    };
    fetchInitialData();
  }, []);

  const fetchArchive = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/awards/archive.php`);
      const data = await res.json();
      if (data.status === "success") {
        setArchive(data.data);
      }
    } catch (err) {
      console.error("Error fetching archive:", err);
    }
  }, []);

  useEffect(() => {
    fetchArchive();
  }, [fetchArchive]);

  useEffect(() => {
    // No longer fetching by selectedEventId since it's now in the modal
  }, []);

  /* ================= ACTIONS ================= */
  const handleAddAward = async () => {
    if (!selectedMasterAward) {
      alert("Error: No award type selected");
      return;
    }

    const formData = new FormData();
    // Removed event_id as outcomes are separate
    formData.append("award_type", category);
    formData.append("award_name", selectedMasterAward.award_name);
    formData.append("rank", newAwardData.rank);
    if (newAwardData.file) {
      formData.append("certificate", newAwardData.file);
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/awards/add.php`, {
        method: "POST",
        body: formData, // No content-type header, browser sets it for FormData
      });
      const data = await res.json();
      if (data.status === "success") {
        alert("Certificate Uploaded Successfully!");
        setNewAwardData({ ...newAwardData, rank: "", file: null });
        fetchArchive();
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error("Error adding award:", err);
    }
  };

  const getCertificateUrl = (path) => {
    if (!path) return "";
    const baseUrl = API_BASE_URL.replace('/backend', '');
    const cleanPath = path.startsWith("backend/") ? path.substring(8) : path;
    return `${baseUrl}/${cleanPath}`;
  };

  const handleDeleteAward = async (id) => {
    if (!window.confirm("Are you sure you want to delete this recognition record?")) return;

    try {
      const formData = new FormData();
      formData.append("id", id);

      const res = await fetch(`${API_BASE_URL}/api/awards/ping_post.php`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.status === "success") {
        fetchArchive();
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error("Error deleting award:", err);
    }
  };

  const filteredMasterAwards = masterAwards.filter(a => 
    a.award_type.toLowerCase().startsWith(category.toLowerCase().substring(0, 3))
  );

  return (
    <>
      {/* ================= SECTION 1: CATEGORY SELECTION ================= */}
      <div style={categoryTabs}>
        <div 
          style={category === "National" ? activeTab : tab} 
          onClick={() => setCategory("National")}
        >
          National Awards
        </div>
        <div 
          style={category === "International" ? activeTab : tab} 
          onClick={() => setCategory("International")}
        >
          International Awards
        </div>
      </div>


      {/* ================= SECTION 3: MASTER LIST (REFERENCE) ================= */}
      <Card>
          <div style={title}>Predefined {category} Categories</div>
          <p style={subtitle}>Reference list of available award names in the database.</p>
          <div style={awardGrid}>
            {filteredMasterAwards.map((ma) => (
              <div 
                key={ma.id} 
                style={masterAwardCard}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-5px)";
                  e.currentTarget.style.boxShadow = "0 10px 15px -3px rgba(0,0,0,0.1)";
                  e.currentTarget.style.borderColor = "#6366f1";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.05)";
                  e.currentTarget.style.borderColor = "#e5e7eb";
                }}
                onClick={() => {
                  setSelectedMasterAward(ma);
                  setShowAddModal(true);
                }}
              >
                <div style={awardTypeLabel}>{ma.award_type}</div>
                <div style={masterAwardName}>{ma.award_name}</div>
              </div>
            ))}
          </div>
      </Card>

      {/* ================= ADD AWARD MODAL ================= */}
      {showAddModal && selectedMasterAward && (
        <div style={overlay}>
          <div style={modal}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700" }}>Record {selectedMasterAward.award_name}</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "20px", color: "#9ca3af" }}
              >
                &times;
              </button>
            </div>
            
            <div style={formGroup}>
              <label style={labelStyle}>Recipient Details / Rank*</label>
              <input 
                type="text" 
                placeholder="e.g. Harsha M - 1st Rank" 
                style={inputStyle}
                value={newAwardData.rank}
                onChange={(e) => setNewAwardData({...newAwardData, rank: e.target.value})}
              />
            </div>

            <div style={formGroup}>
              <label style={labelStyle}>Upload Certificate (PDF/Image)</label>
              <input 
                type="file" 
                style={inputStyle}
                onChange={(e) => setNewAwardData({...newAwardData, file: e.target.files[0]})}
              />
            </div>

            <div style={modalActions}>
              <Button onClick={handleAddAward} style={{ width: "100%" }}>
                Upload & Save Recognition
              </Button>
            </div>
            <p style={{ fontSize: "12px", color: "#9ca3af", textAlign: "center", marginTop: "12px" }}>
              You can upload multiple certificates by saving them one by one.
            </p>
          </div>
        </div>
      )}
      {/* ================= SECTION 4: RECOGNITION ARCHIVE ================= */}
      <Card>
        <div style={title}>Recognition & Outcome Archive</div>
        <p style={subtitle}>History of all recorded awards and achievements.</p>
        
        <div style={{ marginTop: "24px", overflowX: "auto" }}>
          <table style={archiveTable}>
            <thead>
              <tr>
                <th style={tableTh}>Award Name</th>
                <th style={tableTh}>Type</th>
                <th style={tableTh}>Event Name / Source</th>
                <th style={tableTh}>Recipient / Rank</th>
                <th style={tableTh}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {archive.map((item) => (
                <tr key={item.id}>
                  <td style={tableTd}>{item.award_name}</td>
                  <td style={tableTd}>
                    <span style={item.award_type.startsWith("Nati") ? natBadge : intBadge}>
                      {item.award_type}
                    </span>
                  </td>
                  <td style={tableTd}>
                    {item.event_name ? (
                      <span style={{ fontWeight: "600", color: "#4f46e5" }}>{item.event_name}</span>
                    ) : (
                      <span style={{ color: "#9ca3af", fontStyle: "italic" }}>Independent Outcome</span>
                    )}
                  </td>
                  <td style={tableTd}>{item.rank}</td>
                  <td style={tableTd}>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                      {item.certificate_path ? (
                        <Button
                          style={viewBtn}
                          onClick={() => setPreviewUrl(getCertificateUrl(item.certificate_path))}
                        >
                          Preview
                        </Button>
                      ) : (
                        <span style={{ color: "#d1d5db", fontSize: "12px" }}>No Doc</span>
                      )}
                      
                      <button 
                        style={deleteBtnStyle}
                        onClick={() => handleDeleteAward(item.id)}
                        title="Delete Record"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {archive.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: "40px", textAlign: "center", color: "#9ca3af" }}>
                    No recorded outcomes found in the archive.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ================= DOCUMENT PREVIEW MODAL ================= */}
      {previewUrl && (
        <div style={overlay}>
          <div style={previewModal}>
            <div style={previewHeader}>
              <div style={{ fontWeight: "700" }}>Document Preview</div>
              <button 
                onClick={() => setPreviewUrl(null)}
                style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: "20px" }}
              >
                &times;
              </button>
            </div>
            <div style={previewBody}>
              {previewUrl.toLowerCase().endsWith(".pdf") ? (
                <iframe 
                  src={previewUrl} 
                  style={{ width: "100%", height: "100%", border: "none" }} 
                  title="PDF Preview"
                />
              ) : (
                <img 
                  src={previewUrl} 
                  alt="Certificate Preview" 
                  style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} 
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/800x600?text=Preview+Not+Available";
                  }}
                />
              )}
            </div>
            <div style={previewFooter}>
              <Button onClick={() => window.open(previewUrl, "_blank")} variant="secondary" style={{ marginRight: "12px" }}>
                Open in New Tab
              </Button>
              <Button onClick={() => setPreviewUrl(null)}>Close Preview</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ================= STYLES ================= */
const categoryTabs = {
  display: "flex",
  gap: "2px",
  background: "#e5e7eb",
  padding: "4px",
  borderRadius: "12px",
  marginBottom: "24px",
  width: "fit-content",
};

const tab = {
  padding: "10px 24px",
  borderRadius: "10px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "600",
  color: "#6b7280",
  transition: "all 0.2s ease",
};

const activeTab = {
  ...tab,
  background: "#fff",
  color: "#1f2937",
  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
};

const labelStyle = {
  display: "block",
  fontSize: "13px",
  fontWeight: "600",
  color: "#374151",
  marginBottom: "8px",
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid #d1d5db",
  fontSize: "14px",
  boxSizing: "border-box",
};

const awardGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
  gap: "12px",
  marginTop: "16px",
};

const masterAwardCard = {
  padding: "16px",
  borderRadius: "12px",
  background: "#fff",
  border: "1px solid #e5e7eb",
  cursor: "pointer",
  transition: "all 0.2s ease",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  minHeight: "100px",
  boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
};

const awardTypeLabel = {
  fontSize: "10px",
  fontWeight: "700",
  color: "#6366f1",
  textTransform: "uppercase",
  marginBottom: "4px",
};

const masterAwardName = {
  fontSize: "13px",
  fontWeight: "600",
  color: "#4b5563",
};

const title = { fontSize: "18px", fontWeight: "700" };
const subtitle = { fontSize: "13px", color: "#6b7280", marginTop: "4px" };
const sectionHeading = { fontSize: "16px", fontWeight: "700", marginBottom: "16px" };

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.4)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
  backdropFilter: "blur(4px)",
};

const modal = {
  background: "#fff",
  padding: "24px",
  borderRadius: "16px",
  width: "400px",
  boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)",
};

const formGroup = {
  marginBottom: "20px",
};

const modalActions = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "12px",
  marginTop: "32px",
};

const archiveTable = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: "13px",
};

const tableTh = {
  textAlign: "left",
  padding: "12px 16px",
  background: "#f8fafc",
  borderBottom: "2px solid #e2e8f0",
  color: "#64748b",
  fontWeight: "600",
  textTransform: "uppercase",
  fontSize: "11px",
};

const tableTd = {
  padding: "16px",
  borderBottom: "1px solid #f1f5f9",
  color: "#334155",
};

const natBadge = {
  padding: "4px 8px",
  borderRadius: "6px",
  background: "#eff6ff",
  color: "#2563eb",
  fontSize: "11px",
  fontWeight: "600",
};

const intBadge = {
  padding: "4px 8px",
  borderRadius: "6px",
  background: "#f0fdf4",
  color: "#16a34a",
  fontSize: "11px",
  fontWeight: "600",
};

const viewBtn = {
  fontSize: "12px",
  fontWeight: "600",
  color: "#6366f1",
  padding: "6px 12px",
  borderRadius: "6px",
  border: "1px solid #e0e7ff",
  background: "#f5f7ff",
  cursor: "pointer",
  transition: "all 0.2s ease",
};

const deleteBtnStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "8px",
  borderRadius: "6px",
  border: "1px solid #fee2e2",
  background: "#fef2f2",
  color: "#ef4444",
  cursor: "pointer",
  transition: "all 0.2s ease",
};

const previewModal = {
  background: "#fff",
  borderRadius: "16px",
  width: "90vw",
  height: "90vh",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)",
};

const previewHeader = {
  background: "#1e293b",
  color: "#fff",
  padding: "16px 24px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const previewBody = {
  flex: 1,
  background: "#f1f5f9",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "auto",
};

const previewFooter = {
  padding: "16px 24px",
  borderTop: "1px solid #e2e8f0",
  display: "flex",
  justifyContent: "flex-end",
  background: "#fff",
};

export default AdminOutcomes;