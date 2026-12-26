import { useState, useEffect } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import API_BASE_URL from "../../config/api";
import CustomDateTimePicker from "../../components/ui/CustomDateTimePicker";
import { FileText, Upload, Calendar, User, CreditCard, Trash2, Eye } from "lucide-react";

/* ================= FIXED EVIDENCE CATEGORIES ================= */
const EVIDENCE_CATEGORIES = [
  "Management Approval",
  "Event Brochure",
  "Event Photos",
  "Sample Project / Prototype",
  "Sample Certificates",
  "Bills Copy",
];

function AdminEvidence() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [evidenceList, setEvidenceList] = useState([]);
  const [expensesList, setExpensesList] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [viewingDocument, setViewingDocument] = useState(null);
  const [showAgendaModal, setShowAgendaModal] = useState(false);
  const [agendaContent, setAgendaContent] = useState("");
  const [showGuestProfileModal, setShowGuestProfileModal] = useState(false);
  const [guestProfileContent, setGuestProfileContent] = useState("");
  const [guestProfilePhoto, setGuestProfilePhoto] = useState("");
  const [guestPhotoFile, setGuestPhotoFile] = useState(null);
  const [agendaFormat, setAgendaFormat] = useState("paragraph");
  const [guestProfileFormat, setGuestProfileFormat] = useState("paragraph");
  const [showViewExpenseModal, setShowViewExpenseModal] = useState(false);

  /* ================= FETCH EVIDENCE DATA ================= */
  const fetchEvidenceData = async (eventId) => {
    if (!eventId) {
      setEvidenceList([]);
      setExpensesList([]);
      return;
    }
    setFetching(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/evidence/list.php?event_id=${eventId}`);
      const result = await res.json();
      if (result.status === "success") {
        setEvidenceList(result.data.evidence);
        setExpensesList(result.data.expenses);
        setAgendaContent(result.data.event?.detailed_report || "");
        setAgendaFormat(result.data.event?.agenda_format || "paragraph");
        setGuestProfileContent(result.data.event?.guest_profile_text || "");
        setGuestProfileFormat(result.data.event?.guest_profile_format || "paragraph");
        setGuestProfilePhoto(result.data.event?.guest_profile_photo || "");
      }
    } catch (err) {
      console.error("Error fetching evidence:", err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchEvidenceData(selectedEventId);
  }, [selectedEventId]);

  /* ================= FETCH EVENTS ================= */
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/events/list.php`);
        const result = await res.json();
        if (result.status === "success") {
          setEvents(result.data);
        }
      } catch (err) {
        console.error("Error fetching events:", err);
      }
    };
    fetchEvents();
  }, []);

  /* ================= UPLOAD LOGIC ================= */
  const [uploadCategory, setUploadCategory] = useState("");
  const [uploadFile, setUploadFile] = useState(null);

  const handleUpload = async () => {
    if (!selectedEventId || !uploadCategory || !uploadFile) {
      alert("Please select event, category and file.");
      return;
    }
    const formData = new FormData();
    formData.append("event_id", selectedEventId);
    formData.append("category", uploadCategory);
    formData.append("file", uploadFile);

    try {
      const res = await fetch(`${API_BASE_URL}/api/evidence/upload.php`, {
        method: "POST",
        body: formData,
      });
      const result = await res.json();
      if (result.status === "success") {
        alert(result.message);
        setShowUploadModal(false);
        fetchEvidenceData(selectedEventId);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error("Upload error:", err);
    }
  };

  /* ================= EXPENSE STATE ================= */
  const [expenseItems, setExpenseItems] = useState([
    {
      category: "Expense",
      description: "",
      quantity: "1",
      amount: "",
      remarks: "",
      expense_date: new Date().toISOString().split("T")[0],
      bill_no: "",
    },
  ]);

  const addItemRow = () => {
    setExpenseItems([
      ...expenseItems,
      {
        category: "Expense",
        description: "",
        quantity: "1",
        amount: "",
        remarks: "",
        expense_date: new Date().toISOString().split("T")[0],
        bill_no: "",
      },
    ]);
  };

  const removeItemRow = (index) => {
    if (expenseItems.length === 1) return;
    setExpenseItems(expenseItems.filter((_, i) => i !== index));
  };

  const updateItemRow = (index, field, value) => {
    const newItems = [...expenseItems];
    newItems[index][field] = value;
    setExpenseItems(newItems);
  };

  const handleSaveExpense = async () => {
    if (!selectedEventId) return alert("Select an event.");

    const valid = expenseItems.every(it => it.description && it.amount);
    if (!valid) return alert("Please fill Item Description and Amount for all rows.");

    const billNos = expenseItems
      .map(it => it.bill_no?.trim())
      .filter(bn => bn !== "");

    const uniqueBillNos = new Set(billNos);
    if (uniqueBillNos.size !== billNos.length) {
      return alert("Duplicate Bill No detected in your current entries.");
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/evidence/save_expense.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: expenseItems, event_id: selectedEventId }),
      });
      const result = await res.json();
      if (result.status === "success") {
        alert(result.message);
        setExpenseItems([{
          category: "Expense",
          description: "",
          quantity: "1",
          amount: "",
          remarks: "",
          expense_date: new Date().toISOString().split("T")[0],
          bill_no: "",
        }]);
        setShowExpenseModal(false);
        fetchEvidenceData(selectedEventId);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error("Expense error:", err);
    }
  };

  const handleSaveEventContent = async (type, content, format) => {
    if (!selectedEventId) return alert("Select an event.");
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/save_event_content.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_id: selectedEventId, type, content, format }),
      });
      const result = await res.json();
      if (result.status === "success") {
        alert(result.message);
        if (type === 'agenda') setShowAgendaModal(false);
        else setShowGuestProfileModal(false);
        fetchEvidenceData(selectedEventId);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error("Save content error:", err);
    }
  };

  const handleSaveAgenda = () => handleSaveEventContent('agenda', agendaContent, agendaFormat);
  const handleSaveGuestProfile = () => handleSaveEventContent('guest', guestProfileContent, guestProfileFormat);

  const handleDeleteEvidence = async (id) => {
    if (!window.confirm("Are you sure you want to delete this document?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/evidence/delete.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const result = await res.json();
      if (result.status === "success") {
        alert(result.message);
        fetchEvidenceData(selectedEventId);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleUploadGuestPhoto = async () => {
    if (!selectedEventId || !guestPhotoFile) return alert("Select photo first.");
    const formData = new FormData();
    formData.append("event_id", selectedEventId);
    formData.append("photo", guestPhotoFile);

    try {
      const res = await fetch(`${API_BASE_URL}/api/events/upload_guest_photo.php`, {
        method: "POST",
        body: formData,
      });
      const result = await res.json();
      if (result.status === "success") {
        alert(result.message);
        setGuestProfilePhoto(result.path);
        setGuestPhotoFile(null);
        fetchEvidenceData(selectedEventId);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error("Photo upload error:", err);
    }
  };

  const grandTotal = expenseItems.reduce((acc, it) => {
    return acc + (Number(it.amount) || 0) * (Number(it.quantity) || 1);
  }, 0);

  const handleGeneratePDF = async () => {
    const idToUse = selectedEventId || "sample";
    try {
      const res = await fetch(`${API_BASE_URL}/api/evidence/generate_report.php?event_id=${idToUse}`);
      const result = await res.json();
      if (result.status === "success") {
        if (result.download_url) window.open(result.download_url, "_blank");
        else alert(result.message);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error("Report error:", err);
    }
  };

  return (
    <>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "20px", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "22px", fontWeight: "800", color: "#111827", letterSpacing: "-0.025em" }}>
              Event Documents Repository
            </div>
            <div style={{ fontSize: "14px", color: "#6b7280", marginTop: "2px" }}>
              Inspection-Ready Evidence & Financial Statement Management
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
            <select value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)} style={selectInput}>
              <option value="">Select Event</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>{event.event_name}</option>
              ))}
            </select>
            <Button
              onClick={() => selectedEventId ? setShowUploadModal(true) : alert("Select event first")}
              style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px" }}
            >
              <Upload size={14} /> Upload
            </Button>
            <Button
              variant="secondary"
              onClick={() => selectedEventId ? setShowExpenseModal(true) : alert("Select event first")}
              style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px" }}
            >
              <CreditCard size={14} /> Expense
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (!selectedEventId) return alert("Select event first");
                setUploadCategory("Sample Certificates");
                setShowUploadModal(true);
              }}
              style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", background: "#fef3c7", color: "#92400e", border: "1px solid #fcd34d" }}
            >
              <FileText size={14} /> Certificates
            </Button>
            <Button
              variant="primary"
              onClick={handleGeneratePDF}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "#111827",
                color: "#fff",
                border: "none",
                padding: "8px 16px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: "700"
              }}
            >
              <FileText size={16} />
              Event Report
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <h3 style={sectionHeading}>Documents</h3>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>Item</th>
              <th style={th}>Category</th>
              <th style={th}>Status</th>
              <th style={th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {fetching ? (
              <tr><td colSpan="4" style={{ textAlign: "center", padding: "20px" }}>Loading...</td></tr>
            ) : !selectedEventId ? (
              <tr><td colSpan="4" style={{ textAlign: "center", padding: "20px" }}>Select event</td></tr>
            ) : evidenceList.length === 0 && expensesList.length === 0 ? (
              <tr><td colSpan="4" style={{ textAlign: "center", padding: "20px" }}>Empty</td></tr>
            ) : (
              <>
                {evidenceList.map((e) => (
                  <tr key={e.id}>
                    <td style={td}>{e.file_name}</td>
                    <td style={td}>{e.category}</td>
                    <td style={td}><Badge label={e.status} type={e.status === "Verified" ? "success" : "warning"} /></td>
                    <td style={td}>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <Button variant="secondary" onClick={() => setViewingDocument(e)} title="View Document" style={{ padding: "6px" }}>
                          <Eye size={16} />
                        </Button>
                        <Button variant="secondary" onClick={() => handleDeleteEvidence(e.id)} title="Delete Document" style={{ padding: "6px", color: "#ef4444" }}>
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {expensesList.length > 0 && (
                  <tr>
                    <td style={{ ...td, fontWeight: "bold" }}>Expense Statement</td>
                    <td style={td}>Expense</td>
                    <td style={td}><Badge label="Entered" type="info" /></td>
                    <td style={td}><Button variant="secondary" onClick={() => setShowViewExpenseModal(true)}>View</Button></td>
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </Card>

      {showUploadModal && (
        <Modal title="Upload" onClose={() => setShowUploadModal(false)}>
          <select style={input} value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)}>
            <option value="">Category</option>
            {EVIDENCE_CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}
          </select>
          <input type="file" style={{ marginTop: "12px" }} onChange={(e) => setUploadFile(e.target.files[0])} />
          <Footer onCancel={() => setShowUploadModal(false)} onSave={handleUpload} />
        </Modal>
      )}

      {showExpenseModal && (
        <Modal
          title="Expense Statement (Manual Entry)"
          onClose={() => setShowExpenseModal(false)}
          fullWidth={true}
        >
          <div style={{ maxHeight: "60vh", overflowY: "auto", paddingRight: "10px" }}>
            {expenseItems.map((item, index) => (
              <div key={index} style={{ marginBottom: "20px", padding: "16px", border: "1px solid #f3f4f6", borderRadius: "12px", position: "relative", backgroundColor: "#f9fafb" }}>
                {expenseItems.length > 1 && (
                  <button
                    onClick={() => removeItemRow(index)}
                    style={{ position: "absolute", top: "10px", right: "10px", background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: "50%", width: "24px", height: "24px", cursor: "pointer", fontSize: "12px", display: "flex", alignItems: "center", justifyContent: "center" }}
                  >✕</button>
                )}

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ fontSize: "12px", fontWeight: "600", color: "#374151" }}>Item Description *</label>
                  <input
                    style={{ ...input, marginTop: "4px" }}
                    placeholder="e.g. Refreshments for Guest Speakers"
                    value={item.description}
                    onChange={(e) => updateItemRow(index, "description", e.target.value)}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "12px" }}>
                  <div>
                    <CustomDateTimePicker
                      label="Date"
                      mode="date"
                      value={item.expense_date ? new Date(item.expense_date) : null}
                      onChange={(val) => updateItemRow(index, "expense_date", val ? val.toISOString().split("T")[0] : "")}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "11px", color: "#6b7280", fontWeight: "600" }}>Bill No</label>
                    <input
                      style={{ ...input, marginTop: "4px" }}
                      type="text"
                      placeholder="Optional"
                      value={item.bill_no}
                      onChange={(e) => updateItemRow(index, "bill_no", e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "11px", color: "#6b7280", fontWeight: "600" }}>Amount *</label>
                    <input
                      style={{ ...input, marginTop: "4px" }}
                      type="number"
                      placeholder="₹"
                      value={item.amount}
                      onChange={(e) => updateItemRow(index, "amount", e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "11px", color: "#6b7280", fontWeight: "600" }}>Qty</label>
                    <input
                      style={{ ...input, marginTop: "4px" }}
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateItemRow(index, "quantity", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "20px" }}>
            <button
              onClick={addItemRow}
              style={{ display: "flex", alignItems: "center", gap: "6px", background: "#eff6ff", border: "1px dashed #1e40af", padding: "10px 16px", borderRadius: "8px", cursor: "pointer", color: "#1e40af", fontSize: "13px", fontWeight: "600" }}
            >
              <span style={{ fontSize: "18px" }}>+</span> Add Another Row
            </button>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "12px", color: "#6b7280" }}>Statement Grand Total</div>
              <div style={{ fontSize: "20px", fontWeight: "800", color: "#111827" }}>
                ₹{grandTotal.toLocaleString()}
              </div>
            </div>
          </div>

          <Footer
            onCancel={() => setShowExpenseModal(false)}
            onSave={handleSaveExpense}
          />
        </Modal>
      )}

      {showAgendaModal && (
        <Modal
          title="Event Agenda (Text Content)"
          onClose={() => setShowAgendaModal(false)}
          fullWidth={true}
        >
          <div style={{ marginBottom: "15px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: "13px", color: "#4b5563" }}>
              Paste the event agenda here. This will appear in the "Agenda" section of the PDF report.
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              {['paragraph', 'bullets', 'table'].map(fmt => (
                <button
                  key={fmt}
                  onClick={() => setAgendaFormat(fmt)}
                  style={{
                    padding: "4px 12px",
                    borderRadius: "20px",
                    fontSize: "11px",
                    fontWeight: "700",
                    border: "1px solid " + (agendaFormat === fmt ? "#1e40af" : "#d1d5db"),
                    background: agendaFormat === fmt ? "#eff6ff" : "#fff",
                    color: agendaFormat === fmt ? "#1e40af" : "#6b7280",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                >
                  {fmt.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            <div>
              <div style={{ fontSize: "12px", fontWeight: "700", marginBottom: "8px", color: "#111827" }}>Edit Content</div>
              <textarea
                style={{ ...input, height: "450px", fontFamily: "inherit", lineHeight: "1.6", padding: "15px", margin: 0 }}
                placeholder="Paste agenda here..."
                value={agendaContent}
                onChange={(e) => setAgendaContent(e.target.value)}
              />
            </div>
            <div>
              <div style={{ fontSize: "12px", fontWeight: "700", marginBottom: "8px", color: "#111827" }}>Live PDF Preview</div>
              <div style={{
                height: "450px",
                border: "1px solid #e5e7eb",
                borderRadius: "6px",
                backgroundColor: "#fff",
                overflowY: "auto",
                padding: "20px",
                fontFamily: "'Times New Roman', serif",
                fontSize: "14px"
              }}>
                <ContentPreview content={agendaContent} format={agendaFormat} />
              </div>
            </div>
          </div>
          <Footer
            onCancel={() => setShowAgendaModal(false)}
            onSave={handleSaveAgenda}
          />
        </Modal>
      )}

      {showGuestProfileModal && (
        <Modal
          title="Guest Profile"
          onClose={() => setShowGuestProfileModal(false)}
          fullWidth={true}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 200px", gap: "24px" }}>
            <div>
              <div style={{ marginBottom: "15px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontSize: "13px", color: "#4b5563" }}>
                  Paste the guest speakers' profile details.
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  {['paragraph', 'bullets', 'table'].map(fmt => (
                    <button
                      key={fmt}
                      onClick={() => setGuestProfileFormat(fmt)}
                      style={{
                        padding: "4px 12px",
                        borderRadius: "20px",
                        fontSize: "11px",
                        fontWeight: "700",
                        border: "1px solid " + (guestProfileFormat === fmt ? "#1e40af" : "#d1d5db"),
                        background: guestProfileFormat === fmt ? "#eff6ff" : "#fff",
                        color: guestProfileFormat === fmt ? "#1e40af" : "#6b7280",
                        cursor: "pointer",
                        transition: "all 0.2s"
                      }}
                    >
                      {fmt.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                <div>
                  <div style={{ fontSize: "12px", fontWeight: "700", marginBottom: "8px", color: "#111827" }}>Edit Profile</div>
                  <textarea
                    style={{ ...input, height: "350px", fontFamily: "inherit", lineHeight: "1.6", padding: "15px", margin: 0 }}
                    placeholder="Paste guest profile details..."
                    value={guestProfileContent}
                    onChange={(e) => setGuestProfileContent(e.target.value)}
                  />
                </div>
                <div>
                  <div style={{ fontSize: "12px", fontWeight: "700", marginBottom: "8px", color: "#111827" }}>Live PDF Preview</div>
                  <div style={{
                    height: "350px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    backgroundColor: "#fff",
                    overflowY: "auto",
                    padding: "20px",
                    fontFamily: "'Times New Roman', serif",
                    fontSize: "14px"
                  }}>
                    <ContentPreview content={guestProfileContent} format={guestProfileFormat} />
                  </div>
                </div>
              </div>
            </div>
            <div style={{ textAlign: "center", borderLeft: "1px solid #f3f4f6", paddingLeft: "24px" }}>
              <div style={{ fontSize: "12px", fontWeight: "700", marginBottom: "12px", color: "#111827" }}>Guest Photo</div>
              {guestProfilePhoto ? (
                <img
                  src={`${API_BASE_URL}/uploads/guest_photos/${guestProfilePhoto}`}
                  alt="Guest"
                  style={{ width: "100%", height: "180px", objectFit: "cover", borderRadius: "12px", marginBottom: "12px", border: "1px solid #e5e7eb", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }}
                />
              ) : (
                <div style={{ width: "100%", height: "180px", background: "#f9fafb", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "12px", color: "#d1d5db", fontSize: "48px", border: "1px dashed #d1d5db" }}>
                  👤
                </div>
              )}
              <input
                type="file"
                id="guest-photo-upload"
                hidden
                accept="image/*"
                onChange={(e) => setGuestPhotoFile(e.target.files[0])}
              />
              <label
                htmlFor="guest-photo-upload"
                style={{ display: "block", padding: "10px", background: "#fff", border: "1px solid #d1d5db", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontWeight: "600", color: "#374151", marginBottom: "12px", transition: "all 0.2s" }}
              >
                {guestPhotoFile ? guestPhotoFile.name : "Choose Photo"}
              </label>
              {guestPhotoFile && (
                <Button size="sm" onClick={handleUploadGuestPhoto} style={{ width: "100%" }}>Upload Photo</Button>
              )}
            </div>
          </div>
          <Footer
            onCancel={() => setShowGuestProfileModal(false)}
            onSave={handleSaveGuestProfile}
          />
        </Modal>
      )}

      {viewingDocument && (
        <div style={overlay} onClick={() => setViewingDocument(null)}>
          <div style={documentViewerModal} onClick={e => e.stopPropagation()}>
            <div style={documentViewerHeader}>
              <h3>{viewingDocument.file_name}</h3>
              <Button onClick={() => setViewingDocument(null)}>Close</Button>
            </div>
            <div style={documentViewerContent}>
              {(() => {
                const url = `${API_BASE_URL}/uploads/evidence/${viewingDocument.file_path}`;
                const ext = viewingDocument.file_name.split('.').pop().toLowerCase();
                if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return <img src={url} style={{ width: "100%" }} />;
                if (ext === 'pdf') return <iframe src={url} style={{ width: "100%", height: "100%" }} />;
                return <div>No preview</div>;
              })()}
            </div>
          </div>
        </div>
      )}
      {showViewExpenseModal && (
        <Modal
          title="Expense Statement Summary"
          onClose={() => setShowViewExpenseModal(false)}
          fullWidth={true}
        >
          <div style={{ maxHeight: "60vh", overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ background: "#f9fafb" }}>
                  <th style={{ ...th, borderBottom: "2px solid #e5e7eb" }}>Date</th>
                  <th style={{ ...th, borderBottom: "2px solid #e5e7eb" }}>Bill No</th>
                  <th style={{ ...th, borderBottom: "2px solid #e5e7eb" }}>Item Description</th>
                  <th style={{ ...th, borderBottom: "2px solid #e5e7eb", textAlign: "right" }}>Amount</th>
                  <th style={{ ...th, borderBottom: "2px solid #e5e7eb", textAlign: "center" }}>Qty</th>
                  <th style={{ ...th, borderBottom: "2px solid #e5e7eb", textAlign: "right" }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {expensesList.map((item, idx) => {
                  const amt = Number(item.amount) || 0;
                  const qty = Number(item.quantity) || 1;
                  return (
                    <tr key={item.id || idx} style={{ borderBottom: "1px solid #f3f4f6" }}>
                      <td style={td}>{item.expense_date}</td>
                      <td style={td}>{item.bill_no || "—"}</td>
                      <td style={td}>{item.description}</td>
                      <td style={{ ...td, textAlign: "right" }}>₹{amt.toLocaleString()}</td>
                      <td style={{ ...td, textAlign: "center" }}>{qty}</td>
                      <td style={{ ...td, textAlign: "right", fontWeight: "600" }}>₹{(amt * qty).toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px", paddingTop: "16px", borderTop: "1px solid #f3f4f6" }}>
            <div style={{ fontSize: "16px", fontWeight: "700", color: "#111827" }}>
              Grand Total: ₹{expensesList.reduce((acc, it) => acc + (Number(it.amount) || 0) * (Number(it.quantity) || 1), 0).toLocaleString()}
            </div>
            <Button onClick={() => setShowViewExpenseModal(false)}>Close</Button>
          </div>
        </Modal>
      )}
    </>
  );
}

function ContentPreview({ content, format }) {
  if (!content) return <div style={{ color: "#9ca3af", textAlign: "center", marginTop: "100px" }}>No content provided</div>;

  const lines = content.split('\n');

  if (format === 'bullets') {
    return (
      <ul style={{ paddingLeft: "15px", margin: 0 }}>
        {lines.filter(l => l.trim() !== "").map((line, idx) => (
          <li key={idx} style={{ marginBottom: "10px" }}>{line}</li>
        ))}
      </ul>
    );
  }

  if (format === 'table') {
    return (
      <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #e5e7eb" }}>
        <tbody>
          {lines.filter(l => l.trim() !== "").map((line, idx) => {
            // Split by 2+ spaces, tab, or common delimiters like | or :
            const cells = line.split(/\s{2,}|\t|\|/).filter(c => c.trim() !== "");
            return (
              <tr key={idx} style={{ borderBottom: "1px solid #e5e7eb", background: idx % 2 === 0 ? "#f9fafb" : "#fff" }}>
                {cells.map((cell, cIdx) => (
                  <td key={cIdx} style={{ borderRight: "1px solid #e5e7eb", padding: "10px", fontSize: "12px", color: "#374151" }}>
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  return <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.6" }}>{content}</div>;
}

function Modal({ title, children, onClose, fullWidth }) {
  return (
    <div style={overlay}>
      <div style={{ ...modal, width: fullWidth ? "1000px" : "560px", maxWidth: "95vw" }}>
        <h3 style={{ marginTop: 0, marginBottom: "20px", fontSize: "18px" }}>{title}</h3>
        {children}
        <div style={{ marginTop: "16px", fontSize: "11px", color: "#9ca3af", textAlign: "center" }}>
          This preview matches the final PDF layout
        </div>
      </div>
    </div>
  );
}

function Footer({ onCancel, onSave }) {
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "24px", paddingTop: "16px", borderTop: "1px solid #f3f4f6" }}>
      <Button variant="secondary" onClick={onCancel}>Cancel</Button>
      <Button onClick={onSave}>Save Changes</Button>
    </div>
  );
}

const selectInput = {
  padding: "8px 12px",
  borderRadius: "6px",
  border: "1px solid #d1d5db",
  fontSize: "13px",
  outline: "none",
  backgroundColor: "#fff"
};

const input = {
  width: "100%",
  padding: "10px 12px",
  marginTop: "5px",
  borderRadius: "6px",
  border: "1px solid #d1d5db",
  fontSize: "13px",
  outline: "none",
  transition: "border-color 0.2s"
};

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.4)",
  backdropFilter: "blur(2px)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000
};

const modal = {
  background: "#fff",
  padding: "24px",
  borderRadius: "12px",
  boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)"
};

const table = { width: "100%", borderCollapse: "collapse", fontSize: "14px" };
const th = { textAlign: "left", padding: "12px", borderBottom: "2px solid #f3f4f6", fontWeight: "600", color: "#374151" };
const td = { padding: "12px", borderBottom: "1px solid #f3f4f6", color: "#4b5563" };
const sectionHeading = { fontSize: "18px", fontWeight: "700", marginBottom: "16px", color: "#111827" };

const documentViewerModal = {
  background: "#fff",
  width: "90vw",
  maxWidth: "1200px",
  height: "90vh",
  display: "flex",
  flexDirection: "column",
  borderRadius: "12px",
  overflow: "hidden"
};

const documentViewerHeader = {
  padding: "16px 24px",
  borderBottom: "1px solid #f3f4f6",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  background: "#f9fafb"
};

const documentViewerContent = { flex: 1, overflow: "auto", background: "#f3f4f6" };

export default AdminEvidence;