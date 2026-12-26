import { useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import API_BASE_URL from "../../config/api";
import { formatDateTime } from "../../utils/dateUtils";
import CustomDateTimePicker from "../../components/ui/CustomDateTimePicker";
import { 
  Mail, 
  MailCheck,
  Send, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  UserCheck, 
  UserX,
  Users, 
  BarChart3, 
  X, 
  RefreshCw, 
  AlertCircle 
} from "lucide-react";

/* ================= GOVERNANCE: FIXED AICTE EVENT TYPES ================= */
const AICTE_EVENT_TYPES = [
  "FDP",
  "Skilling Programme",
  "Bootcamp",
  "Ideation Workshop",
  "Awareness Workshops for Industries",
  "Professional Skilling",
  "School Teacher Awareness",
  "Open Day for Students",
  "Annual Conference",
  "Symposium of all IDEA Labs",
  "Others (AICTE-approved only)",
];

const DEPARTMENTS = ["CSE", "CSE_AIML", "AIDS", "IT", "ECE", "CIVIL", "BIO", "MECH", "CHEM"];
const ACADEMIC_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

/* ================= API MAPPING (UI TO DB) ================= */
const EVENT_TYPE_MAP = {
  "FDP": "FDP",
  "Skilling Programme": "SKILLING_PROGRAMME",
  "Bootcamp": "BOOTCAMP",
  "Ideation Workshop": "IDEATION_WORKSHOP",
  "Awareness Workshops for Industries": "INDUSTRY_AWARENESS",
  "Professional Skilling": "PROFESSIONAL_SKILLING",
  "School Teacher Awareness": "SCHOOL_TEACHER_AWARENESS",
  "Open Day for Students": "OPEN_DAY",
  "Annual Conference": "ANNUAL_CONFERENCE",
  "Symposium of all IDEA Labs": "IDEA_LAB_SYMPOSIUM",
  "Others (AICTE-approved only)": "OTHERS"
};

/* ================= SHARED FILTER STYLE ================= */
const filterStyle = {
  padding: "8px 10px",
  border: "1px solid #d1d5db",
  borderRadius: "6px",
  fontSize: "13px",
};

/* ================= ACTIONS BY STATUS ================= */
const ACTIONS_BY_STAGE = {
  DRAFT: ["Open Registration", "Edit Event", "Delete Event"],
  "Registration Open": ["View Email Delivery", "Close Registration", "View Registrations"],
  LIVE: ["View Email Delivery", "Monitor Event", "Record Attendance"],
  Completed: [
    "View Email Delivery",
    "Upload Evidence",
    "Add Awards & Outcomes",
    "View Final Event Report",
  ],
  Archived: ["View Email Delivery", "View Final Event Report"],
};

function AdminEvents() {
  const navigate = useNavigate();
  const [showHostModal, setShowHostModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [nextEventNumber, setNextEventNumber] = useState("EVT-001");
  const [departments, setDepartments] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [sections, setSections] = useState([]);
  const [studentTypes, setStudentTypes] = useState([]);

  // Recipient Preview & Delivery Dashboard Modals
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [showStudentList, setShowStudentList] = useState(false);

  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [deliveryLoading, setDeliveryLoading] = useState(false);
  const [deliveryData, setDeliveryData] = useState(null);
  const [retryingMail, setRetryingMail] = useState(false);

  const openRegistrationPreview = async (event) => {
    setSelectedEvent(event);
    setShowPreviewModal(true);
    setPreviewLoading(true);
    setShowStudentList(false);
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/get_recipients.php?event_id=${event.id}`);
      const data = await res.json();
      if (data.status === "success") {
        setPreviewData(data);
      } else {
        alert(data.message || "Failed to fetch recipient preview");
      }
    } catch (err) {
      console.error("Recipient preview error:", err);
      alert("Network error fetching recipient preview.");
    } finally {
      setPreviewLoading(false);
    }
  };

  const confirmOpenRegistration = async () => {
    if (!selectedEvent) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/update_status.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_id: selectedEvent.id,
          status: "Registration Open",
        }),
      });
      const data = await res.json();
      if (data.status === "success") {
        alert(data.message || "Registration opened successfully!");
        setShowPreviewModal(false);
        fetchEvents();
        openDeliveryDashboard(selectedEvent);
      } else {
        alert(data.message || "Failed to open registration");
      }
    } catch (err) {
      console.error("Open registration error:", err);
      alert("Network error while opening registration.");
    } finally {
      setLoading(false);
    }
  };

  const openDeliveryDashboard = async (event) => {
    setSelectedEvent(event);
    setShowDeliveryModal(true);
    setDeliveryLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/email_delivery_stats.php?event_id=${event.id}`);
      const data = await res.json();
      if (data.status === "success") {
        setDeliveryData(data);
      } else {
        alert(data.message || "Failed to load email delivery stats");
      }
    } catch (err) {
      console.error("Delivery stats error:", err);
      alert("Network error fetching delivery stats.");
    } finally {
      setDeliveryLoading(false);
    }
  };

  const handleRetryFailedEmails = async () => {
    if (!selectedEvent) return;
    setRetryingMail(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/retry_failed_emails.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_id: selectedEvent.id }),
      });
      const data = await res.json();
      alert(data.message || "Failed email retry triggered!");
      openDeliveryDashboard(selectedEvent);
    } catch (err) {
      console.error("Retry failed error:", err);
      alert("Network error while retrying failed emails.");
    } finally {
      setRetryingMail(false);
    }
  };

  const [resendingStudentId, setResendingStudentId] = useState(null);

  const handleResendSingleEmail = async (studentId, studentEmail) => {
    if (!selectedEvent || !studentId) return;
    setResendingStudentId(studentId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/resend_single_email.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_id: selectedEvent.id, student_id: studentId }),
      });
      const data = await res.json();
      if (data.status === "success") {
        alert(data.message || ("Invitation email sent successfully to " + studentEmail));
        openDeliveryDashboard(selectedEvent);
      } else {
        alert(data.message || ("Failed to send email to " + studentEmail));
      }
    } catch (err) {
      console.error("Resend single email error:", err);
      alert("Network error while sending email.");
    } finally {
      setResendingStudentId(null);
    }
  };

  const [formData, setFormData] = useState({
    eventType: "",
    department: "",
    year: "",
    section: "",
    studentType: "",
    eventName: "",
    description: "",
    startDate: "",
    endDate: "",
  });
  const [approvalFile, setApprovalFile] = useState(null);
  const [brochureFile, setBrochureFile] = useState(null);

  const [filterData, setFilterData] = useState({
    type: "",
    startDate: "",
    endDate: "",
    search: "",
  });

  /* ================= UTILS: AUTO EVENT NUMBER ================= */
  const fetchNextEventNumber = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/get_next_number.php`);
      const text = await res.text();
      try {
        const data = JSON.parse(text);
        if (data.status === "success" && data.next_event_number) {
          setNextEventNumber(data.next_event_number);
        }
      } catch {
        setNextEventNumber("EVT-001");
      }
    } catch (error) {
      setNextEventNumber("EVT-001");
    }
  };

  /* ================= SCROLL LOCK EFFECT ================= */
  useEffect(() => {
    if (showHostModal) {
      // Lock body scroll when modal opens
      document.body.style.overflow = "hidden";
      document.body.style.height = "100vh";
      fetchNextEventNumber();
    } else {
      // Unlock body scroll when modal closes
      document.body.style.overflow = "";
      document.body.style.height = "";
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = "";
      document.body.style.height = "";
    };
  }, [showHostModal]);

  /* ================= ESCAPE KEY TO CLOSE ================= */
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && showHostModal) {
        setShowHostModal(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [showHostModal]);

  /* ================= FETCH EVENTS ================= */
  const fetchEvents = useCallback(async (overrides = null) => {
    setFetching(true);
    // Bullet-proof against accidental React events being passed as overrides
    const actualOverrides = (overrides && overrides.nativeEvent) ? null : overrides;
    const activeFilters = actualOverrides || filterData;

    try {
      const queryParams = new URLSearchParams();
      if (activeFilters.type) queryParams.append("type", activeFilters.type);
      if (activeFilters.startDate) queryParams.append("startDate", activeFilters.startDate);
      if (activeFilters.endDate) queryParams.append("endDate", activeFilters.endDate);
      if (activeFilters.search) queryParams.append("search", activeFilters.search.trim());

      const url = `${API_BASE_URL}/api/events/list.php?${queryParams.toString()}`;
      // Fetching events with filters

      const response = await fetch(url);
      const result = await response.json();

      if (result.status === "success") {
        setEvents(result.data);
      } else {
        console.error("Fetch Error:", result.message);
      }
    } catch (error) {
      console.error("Network Error:", error);
    } finally {
      setFetching(false);
    }
  }, [filterData]);

  useEffect(() => {
    fetchEvents();
    fetchDepartments();
    fetchAcademicYears();
    fetchSections();
    fetchStudentTypes();
  }, [fetchEvents]);

  /* ================= FETCH DEPARTMENTS ================= */
  const fetchDepartments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/departments/list.php`);
      const result = await response.json();
      if (result.status === "success") {
        setDepartments(result.data);
      }
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  /* ================= FETCH ACADEMIC YEARS ================= */
  const fetchAcademicYears = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/academic_years/list.php`);
      const result = await response.json();
      if (result.status === "success") {
        setAcademicYears(result.data);
      }
    } catch (error) {
      console.error("Error fetching academic years:", error);
    }
  };

  /* ================= FETCH SECTIONS ================= */
  const fetchSections = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/sections/list.php`);
      const result = await response.json();
      if (result.status === "success") {
        setSections(result.data);
      }
    } catch (error) {
      console.error("Error fetching sections:", error);
    }
  };

  /* ================= FETCH STUDENT TYPES ================= */
  const fetchStudentTypes = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/student_types/list.php`);
      const result = await response.json();
      if (result.status === "success") {
        setStudentTypes(result.data);
      }
    } catch (error) {
      console.error("Error fetching student types:", error);
    }
  };

  const handleCreateEvent = async () => {
    // Basic frontend validation
    if (!formData.eventType || !formData.eventName || !formData.startDate || !formData.endDate || !formData.department || !formData.year || !formData.section || !formData.studentType) {
      alert("Please fill in all mandatory fields (*)");
      return;
    }

    if (!approvalFile) {
      alert("Please attach the Management Approval Document");
      return;
    }

    const form = new FormData();
    form.append("event_number", nextEventNumber);
    form.append("event_type", EVENT_TYPE_MAP[formData.eventType] || "OTHERS");
    form.append("department_id", formData.department);
    form.append("academic_year_id", formData.year);
    form.append("section_id", formData.section);
    form.append("student_type_id", formData.studentType);
    form.append("event_name", formData.eventName);
    form.append("description", formData.description);
    form.append("start_date", formData.startDate);
    form.append("end_date", formData.endDate);
    form.append("admin_id", 1); // Placeholder for authenticated admin ID

    if (approvalFile) {
      form.append("approval_doc", approvalFile);
    }
    if (brochureFile) {
      form.append("brochure", brochureFile);
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/events/create.php`, {
        method: "POST",
        // Do not set Content-Type header when using FormData, 
        // the browser will set it automatically with the correct boundary
        body: form,
      });

      const text = await res.text();
      let data = null;
      try {
        data = JSON.parse(text);
      } catch (err) {
        console.error("Non-JSON response from create.php:", text);
      }

      if (data?.status === "success") {
        alert(data.message || "Event created successfully as DRAFT.");
        setShowHostModal(false);
        setFormData({
          eventType: "",
          department: "",
          year: "",
          section: "",
          studentType: "",
          eventName: "",
          description: "",
          startDate: "",
          endDate: "",
        });
        setApprovalFile(null);
        setBrochureFile(null);
        fetchEvents();
      } else {
        const errorMessage = data?.message || data?.error || (text ? text.substring(0, 150) : `Server Error (${res.status})`);
        alert(`Failed to create event: ${errorMessage}`);
      }

      setShowHostModal(false);
      setFormData({
        eventType: "",
        department: "",
        year: "",
        section: "",
        studentType: "",
        eventName: "",
        description: "",
        startDate: "",
        endDate: "",
      });
      setApprovalFile(null);
      setBrochureFile(null);
      // Refresh logic
      fetchEvents();
    } catch (error) {
      console.error("API error:", error);
      alert("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (event, newStatus) => {
    if (!window.confirm(`Are you sure you want to change status to "${newStatus}"?`)) return;

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/update_status.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_id: event.id,
          status: newStatus
        }),
      });

      const data = await res.json();
      if (data.status === "success") {
        alert(data.message || `Status updated to ${newStatus}`);
        fetchEvents();
      } else {
        alert(data.message || "Failed to update status");
      }
    } catch (error) {
      console.error("Status update error:", error);
      alert("Network error while updating status.");
    } finally {
      setLoading(false);
    }
  };

  /* ================= TABLE STRUCTURE (FINAL) ================= */
  const columns = [
    "Event No",
    "Event Name",
    "Event Type",
    "Start Date",
    "End Date",
    "Days",
    "Registrations",
    "Certificates",
    "Status",
    "Actions",
  ];

  const tableData = events.map((event) => {
    // Calculate days
    const start = new Date(event.start_date);
    const end = new Date(event.end_date);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    return [
      event.event_number,
      <span
        key={event.id}
        style={{ color: "#2563eb", cursor: "pointer", fontWeight: "500" }}
        onClick={() => navigate(`/admin/events/${event.id}`)}
      >
        {event.event_name}
      </span>,
      Object.keys(EVENT_TYPE_MAP).find(key => EVENT_TYPE_MAP[key] === event.event_type) || event.event_type,
      formatDateTime(event.start_date),
      formatDateTime(event.end_date),
      diffDays,
      <span
        style={{ color: "#2563eb", cursor: "pointer", textDecoration: "underline" }}
        onClick={() => navigate(`/admin/registrations?event_id=${event.id}`)}
      >
        {`${event.approved_regs || 0} / ${event.total_regs || 0}`}
      </span>,
      <Badge
        label="Pending"
        type="warning"
      />, // Placeholder for certificates
      <Badge label={event.status} />,
      <select
        style={{ padding: "8px 10px", fontSize: "12px", borderRadius: "6px", border: "1px solid #d1d5db", width: "140px" }}
        onChange={(e) => {
          const action = e.target.value;
          if (!action) return;

          switch (action) {
            case "Open Registration":
              openRegistrationPreview(event);
              break;
            case "View Email Delivery":
              openDeliveryDashboard(event);
              break;
            case "Close Registration":
              handleStatusUpdate(event, "LIVE");
              break;
            case "View Registrations":
              navigate(`/admin/registrations?event_id=${event.id}`);
              break;
            case "Monitor Event":
              navigate(`/admin/attendance?event_id=${event.id}`);
              break;
            case "Record Attendance":
              navigate(`/admin/attendance?event_id=${event.id}`);
              break;
            case "Upload Evidence":
              navigate("/admin/evidence");
              break;
            case "Add Awards & Outcomes":
              navigate("/admin/evidence");
              break;
            case "View Final Event Report":
              navigate("/admin/analytics");
              break;
            default:
              alert(`Action "${action}" for ${event.event_name} is under development.`);
          }
          e.target.value = "";
        }}
      >
        <option value="">⋮ Manage</option>
        {(ACTIONS_BY_STAGE[event.status] || []).map((action) => (
          <option key={action} value={action}>
            {action}
          </option>
        ))}
      </select>,
    ];
  });

  return (
    <>
      {/* ================= PAGE HEADER ================= */}
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "20px", fontWeight: "700" }}>
              AICTE IDEA Lab Events
            </div>
            <div style={{ fontSize: "13px", color: "#6b7280" }}>
              Governed Event Hosting & Lifecycle Management
            </div>
          </div>
          <Button onClick={() => setShowHostModal(true)}>➕ Host Event</Button>
        </div>
      </Card>

      {/* ================= EVENT TYPES ================= */}
      <Card>
        <h3 style={sectionHeading}>AICTE-Approved Event Types</h3>
        <div className="event-types-grid">
          {AICTE_EVENT_TYPES.map((type) => (
            <div
              key={type}
              style={{
                width: "100%",
                height: "48px",
                padding: "8px 10px",
                background: "#f9fafb",
                borderRadius: "6px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                fontSize: "12px",
                fontWeight: "500",
                lineHeight: "1.3",
                overflow: "hidden",
                border: "1px solid #e5e7eb",
                color: "#374151",
                boxSizing: "border-box",
              }}
            >
              {type}
            </div>
          ))}
        </div>
      </Card>

      {/* ================= FILTERS ================= */}
      <Card>
        <h3 style={sectionHeading}>Filters & Search</h3>
        <div className="filters-grid">
          <select
            style={filterStyle}
            value={filterData.type}
            onChange={(e) => setFilterData({ ...filterData, type: e.target.value })}
          >
            <option value="">Event Type (All)</option>
            {AICTE_EVENT_TYPES.map(type => (
              <option key={type} value={EVENT_TYPE_MAP[type] || type}>{type}</option>
            ))}
          </select>
          <CustomDateTimePicker
            mode="date"
            placeholder="Select Start Date"
            value={filterData.startDate ? new Date(filterData.startDate) : null}
            onChange={(val) => {
              if (!val) {
                setFilterData({ ...filterData, startDate: "" });
                return;
              }
              const y = val.getFullYear();
              const m = String(val.getMonth() + 1).padStart(2, '0');
              const d = String(val.getDate()).padStart(2, '0');
              setFilterData({ ...filterData, startDate: `${y}-${m}-${d}` });
            }}
          />
          <CustomDateTimePicker
            mode="date"
            placeholder="Select End Date"
            value={filterData.endDate ? new Date(filterData.endDate) : null}
            onChange={(val) => {
              if (!val) {
                setFilterData({ ...filterData, endDate: "" });
                return;
              }
              const y = val.getFullYear();
              const m = String(val.getMonth() + 1).padStart(2, '0');
              const d = String(val.getDate()).padStart(2, '0');
              setFilterData({ ...filterData, endDate: `${y}-${m}-${d}` });
            }}
          />
        </div>

        <div className="search-actions-flex">
          <input
            style={{ ...filterStyle, width: "50%", boxSizing: "border-box" }}
            placeholder="Search by Event Name / Event Number"
            value={filterData.search}
            onChange={(e) => setFilterData({ ...filterData, search: e.target.value })}
            onKeyPress={(e) => { if (e.key === 'Enter') fetchEvents(); }}
          />
          <Button onClick={() => fetchEvents()}>Apply Filters</Button>
          <Button
            variant="secondary"
            onClick={() => {
              const resetFilters = { type: "", startDate: "", endDate: "", search: "" };
              setFilterData(resetFilters);
              fetchEvents(resetFilters);
            }}
          >
            Clear
          </Button>
        </div>
      </Card>

      {/* ================= EVENTS TABLE ================= */}
      <Card>
        <h3 style={sectionHeading}>All Events (Governed View)</h3>
        <div className="governed-events-table">
          <style>{`
            .governed-events-table th:nth-child(6),
            .governed-events-table td:nth-child(6) {
              text-align: center !important;
            }
          `}</style>
          {fetching ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>
              <div className="spinner" style={{ marginBottom: "10px" }}>⌛</div>
              Fetching real-time data from database...
            </div>
          ) : events.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>
              No events found in the database.
            </div>
          ) : (
            <Table columns={columns} data={tableData} />
          )}
        </div>
      </Card>

      {/* ================= HOST EVENT MODAL (PROPER MODAL WITH BACKDROP) ================= */}
      {showHostModal && (
        <div className="insta-modal-overlay" onClick={() => setShowHostModal(false)}>
          <div className="insta-modal-wrapper" style={{ maxWidth: "820px" }} onClick={(e) => e.stopPropagation()}>
            <div className="insta-modal-card">
              {/* Close X Button */}
              <button
                className="insta-close-btn"
                onClick={() => setShowHostModal(false)}
                title="Close"
              >
                ×
              </button>

            {/* Modal Header */}
            <h2 style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: "#111827", paddingRight: "40px" }}>
              Host New Event
            </h2>

            {/* Form Container */}
            <div style={{ marginTop: "20px" }}>
              {/* Row 1: Event Number (Full Width) */}
              <div
                style={{
                  background: "#f9fafb",
                  padding: "10px 12px",
                  borderRadius: "12px",
                  border: "1px solid #e5e7eb",
                  fontSize: "13px",
                  height: "40px",
                  display: "flex",
                  alignItems: "center",
                  color: "#374151",
                  lineHeight: "1.3",
                }}
              >
                Event Number (Auto-generated):{" "}
                <strong style={{ marginLeft: "6px", color: "#111827", fontSize: "14px" }}>
                  {nextEventNumber}
                </strong>
              </div>

              {/* Row 2: Category Dropdown (Full Width) */}
              <div style={{ marginTop: "14px" }}>
                <select
                  value={formData.eventType}
                  onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                  style={{
                    width: "100%",
                    height: "40px",
                    padding: "10px 6px",
                    border: "1px solid #d0d7de",
                    borderRadius: "12px",
                    fontSize: "14px",
                    color: "#374151",
                    backgroundColor: "#fff",
                    cursor: "pointer",
                    outline: "none",
                    lineHeight: "1.3",
                    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#2563eb";
                    e.target.style.boxShadow = "0 0 0 2px rgba(37, 99, 235, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#d0d7de";
                    e.target.style.boxShadow = "none";
                  }}
                >
                  <option value="" style={{ color: "#9ca3af" }}>Select Event Type *</option>
                  {AICTE_EVENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Row 3: Department & Year Dropdowns */}
              <div
                style={{
                  marginTop: "14px",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "14px",
                }}
              >
                {/* Department Dropdown */}
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  style={{
                    width: "100%",
                    height: "40px",
                    padding: "10px 6px",
                    border: "1px solid #d0d7de",
                    borderRadius: "12px",
                    fontSize: "14px",
                    color: "#374151",
                    backgroundColor: "#fff",
                    cursor: "pointer",
                    outline: "none",
                    lineHeight: "1.3",
                    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#2563eb";
                    e.target.style.boxShadow = "0 0 0 2px rgba(37, 99, 235, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#d0d7de";
                    e.target.style.boxShadow = "none";
                  }}
                >
                  <option value="">Select Department *</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.code}>
                      {dept.name}
                    </option>
                  ))}
                </select>

                {/* Year Dropdown */}
                <select
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  style={{
                    width: "100%",
                    height: "40px",
                    padding: "10px 6px",
                    border: "1px solid #d0d7de",
                    borderRadius: "12px",
                    fontSize: "14px",
                    color: "#374151",
                    backgroundColor: "#fff",
                    cursor: "pointer",
                    outline: "none",
                    lineHeight: "1.3",
                    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#2563eb";
                    e.target.style.boxShadow = "0 0 0 2px rgba(37, 99, 235, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#d0d7de";
                    e.target.style.boxShadow = "none";
                  }}
                >
                  <option value="">Select Year *</option>
                  {academicYears.map((year) => (
                    <option key={year.id} value={year.id}>
                      {year.label}
                    </option>
                  ))}
                </select>

                {/* Section Dropdown */}
                <select
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                  style={{
                    width: "100%",
                    height: "40px",
                    padding: "10px 6px",
                    border: "1px solid #d0d7de",
                    borderRadius: "12px",
                    fontSize: "14px",
                    color: "#374151",
                    backgroundColor: "#fff",
                    cursor: "pointer",
                    outline: "none",
                    lineHeight: "1.3",
                    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#2563eb";
                    e.target.style.boxShadow = "0 0 0 2px rgba(37, 99, 235, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#d0d7de";
                    e.target.style.boxShadow = "none";
                  }}
                >
                  <option value="">Select Section *</option>
                  {sections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Row 3.6: Student Type Dropdown */}
              <div style={{ marginTop: "14px" }}>
                <select
                  value={formData.studentType}
                  onChange={(e) => setFormData({ ...formData, studentType: e.target.value })}
                  style={{
                    width: "100%",
                    height: "40px",
                    padding: "10px 6px",
                    border: "1px solid #d0d7de",
                    borderRadius: "12px",
                    fontSize: "14px",
                    color: "#374151",
                    backgroundColor: "#fff",
                    cursor: "pointer",
                    outline: "none",
                    lineHeight: "1.3",
                    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#2563eb";
                    e.target.style.boxShadow = "0 0 0 2px rgba(37, 99, 235, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#d0d7de";
                    e.target.style.boxShadow = "none";
                  }}
                >
                  <option value="">Select Student Type *</option>
                  {studentTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Row 4: Event Name (Left) + Description (Right) */}
              <div
                style={{
                  marginTop: "14px",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "20px",
                  alignItems: "flex-start",
                }}
              >
                {/* Event Name Input */}
                <div>
                  <input
                    type="text"
                    placeholder="Event Name *"
                    value={formData.eventName}
                    onChange={(e) => setFormData({ ...formData, eventName: e.target.value })}
                    style={{
                      width: "100%",
                      height: "62px",
                      padding: "10px 6px",
                      border: "1px solid #d0d7de",
                      borderRadius: "12px",
                      fontSize: "14px",
                      color: "#374151",
                      backgroundColor: "#fff",
                      outline: "none",
                      lineHeight: "1.3",
                      boxSizing: "border-box",
                      transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#2563eb";
                      e.target.style.boxShadow = "0 0 0 2px rgba(37, 99, 235, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#d0d7de";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                  <style>{`
                    input::placeholder {
                      font-size: 13px;
                      color: #9ca3af;
                    }
                  `}</style>
                </div>

                {/* Description Textarea */}
                <div>
                  <textarea
                    placeholder="Description"
                    rows="3"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    style={{
                      width: "100%",
                      height: "62px",
                      padding: "10px 6px",
                      border: "1px solid #d0d7de",
                      borderRadius: "12px",
                      fontSize: "14px",
                      color: "#374151",
                      backgroundColor: "#fff",
                      outline: "none",
                      resize: "vertical",
                      fontFamily: "inherit",
                      lineHeight: "1.4",
                      boxSizing: "border-box",
                      transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#2563eb";
                      e.target.style.boxShadow = "0 0 0 2px rgba(37, 99, 235, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#d0d7de";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                  <style>{`
                    textarea::placeholder {
                      font-size: 13px;
                      color: #9ca3af;
                    }
                  `}</style>
                </div>
              </div>

              {/* Row 5: Start Date (Left) + End Date (Right) */}
              <div
                style={{
                  marginTop: "14px",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "20px",
                }}
              >
                {/* Start Date */}
                <div>
                  <CustomDateTimePicker
                    label="Start Date & Time *"
                    mode="datetime"
                    value={formData.startDate ? new Date(formData.startDate) : null}
                    onChange={(val) => {
                      if (!val) {
                        setFormData({ ...formData, startDate: "", endDate: "" });
                        return;
                      }
                      const y = val.getFullYear();
                      const m = String(val.getMonth() + 1).padStart(2, '0');
                      const d = String(val.getDate()).padStart(2, '0');
                      const h = String(val.getHours()).padStart(2, '0');
                      const mn = String(val.getMinutes()).padStart(2, '0');
                      const newStart = `${y}-${m}-${d}T${h}:${mn}`;
                      setFormData({
                        ...formData,
                        startDate: newStart,
                        endDate: ""
                      });
                    }}
                  />
                </div>

                {/* End Date */}
                <div>
                  <CustomDateTimePicker
                    label="End Date & Time *"
                    mode="datetime"
                    disabled={!formData.startDate}
                    selectionStart={formData.startDate ? new Date(formData.startDate) : null}
                    minDate={formData.startDate ? new Date(formData.startDate) : null}
                    value={formData.endDate ? new Date(formData.endDate) : null}
                    onChange={(val) => {
                      if (!val) {
                        setFormData({ ...formData, endDate: "" });
                        return;
                      }
                      const y = val.getFullYear();
                      const m = String(val.getMonth() + 1).padStart(2, '0');
                      const d = String(val.getDate()).padStart(2, '0');
                      const h = String(val.getHours()).padStart(2, '0');
                      const mn = String(val.getMinutes()).padStart(2, '0');
                      const newEnd = `${y}-${m}-${d}T${h}:${mn}`;
                      setFormData({ ...formData, endDate: newEnd });
                    }}
                  />
                </div>
              </div>

              {/* Row 6: Uploads (Approval & Brochure) */}
              <div
                style={{
                  marginTop: "14px",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "20px",
                }}
              >
                {/* Approval Document Upload */}
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#374151",
                      marginBottom: "6px",
                    }}
                  >
                    Management Approval Document{" "}
                    <span style={{ color: "#dc2626" }}>*</span>
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="file"
                      id="approval-upload"
                      accept=".pdf,.jpg,.png"
                      onChange={(e) => setApprovalFile(e.target.files[0])}
                      style={{
                        position: "absolute",
                        opacity: 0,
                        width: "100%",
                        height: "42px", // Matching CustomDateTimePicker height
                        cursor: "pointer",
                        zIndex: 2
                      }}
                    />
                    <label
                      htmlFor="approval-upload"
                      className={approvalFile ? "upload-success" : ""}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "100%",
                        height: "42px", // Matching CustomDateTimePicker height
                        border: "1px solid #d0d7de",
                        borderRadius: "12px",
                        fontSize: "13px",
                        color: approvalFile ? "#2563eb" : "#6b7280",
                        backgroundColor: "#fff",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        padding: "0 10px",
                        boxSizing: "border-box"
                      }}
                    >
                      {approvalFile ? `✔️ ${approvalFile.name}` : "📎 Choose Approval Doc"}
                    </label>
                  </div>
                </div>

                {/* Brochure Upload */}
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#374151",
                      marginBottom: "6px",
                    }}
                  >
                    Event Brochure (to be mailed)
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="file"
                      id="brochure-upload"
                      accept=".pdf,.jpg,.png"
                      onChange={(e) => setBrochureFile(e.target.files[0])}
                      style={{
                        position: "absolute",
                        opacity: 0,
                        width: "100%",
                        height: "42px", // Matching CustomDateTimePicker height
                        cursor: "pointer",
                        zIndex: 2
                      }}
                    />
                    <label
                      htmlFor="brochure-upload"
                      className={brochureFile ? "upload-success" : ""}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "100%",
                        height: "42px", // Matching CustomDateTimePicker height
                        border: "1px solid #d0d7de",
                        borderRadius: "12px",
                        fontSize: "13px",
                        color: brochureFile ? "#2563eb" : "#6b7280",
                        backgroundColor: "#fff",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        padding: "0 10px",
                        boxSizing: "border-box"
                      }}
                    >
                      {brochureFile ? `✔️ ${brochureFile.name}` : "📎 Choose Brochure"}
                    </label>
                  </div>
                </div>
              </div>

              {/* Row 7: Helper Text */}
              <div
                style={{
                  marginTop: "8px",
                  fontSize: "12px",
                  color: "#6b7280",
                  lineHeight: "1.4",
                }}
              >
                Approval document is mandatory. Brochure will be automatically attached to student invitation emails.
              </div>

              {/* Row 8: Buttons (Bottom Right) */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  marginTop: "24px",
                  paddingTop: "16px",
                  borderTop: "1px solid #e5e7eb",
                }}
              >
                <Button
                  variant="secondary"
                  onClick={() => setShowHostModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateEvent}
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save as Draft"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* ================= RECIPIENT PREVIEW MODAL ================= */}
      {/* ================= OPEN REGISTRATION PREVIEW MODAL ================= */}
      {showPreviewModal && selectedEvent && (
        <div className="insta-modal-overlay" onClick={() => setShowPreviewModal(false)}>
          <div className="insta-modal-wrapper" style={{ maxWidth: "580px" }} onClick={(e) => e.stopPropagation()}>
            <div className="insta-modal-card">
              <button
                className="insta-close-btn"
                onClick={() => setShowPreviewModal(false)}
                title="Close"
              >
                <X size={18} />
              </button>

              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
                <div style={{
                  background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
                  width: "40px",
                  height: "40px",
                  borderRadius: "12px",
                  color: "#ffffff",
                  boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  <Mail size={22} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: "19px", fontWeight: "800", color: "#0f172a", letterSpacing: "-0.3px" }}>
                    Open Registration & Email Preview
                  </h2>
                  <p style={{ fontSize: "13px", color: "#64748b", margin: "2px 0 0 0" }}>
                    Review calculated eligible students before opening event registration.
                  </p>
                </div>
              </div>

              {/* Event Info Banner with Instagram Gradient Accent */}
              <div style={{
                position: "relative",
                background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
                padding: "14px 18px 14px 22px",
                borderRadius: "14px",
                border: "1px solid #e2e8f0",
                overflow: "hidden"
              }}>
                <div style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: "5px",
                  background: "linear-gradient(180deg, #405DE6, #833AB4, #C13584, #E1306C, #FD1D1D, #FCAF45)"
                }} />
                <div style={{ fontWeight: "800", color: "#0f172a", fontSize: "15px", letterSpacing: "-0.3px" }}>
                  {selectedEvent.event_name}
                </div>
                <div style={{ fontSize: "12px", color: "#475569", marginTop: "6px", display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <span>Target Criteria:</span>
                  <span style={{ background: "#e2e8f0", padding: "2px 8px", borderRadius: "6px", fontWeight: "700", color: "#334155" }}>
                    Dept: {selectedEvent.department_id || "All"}
                  </span>
                  <span style={{ background: "#e2e8f0", padding: "2px 8px", borderRadius: "6px", fontWeight: "700", color: "#334155" }}>
                    Year: {selectedEvent.academic_year_id || "All"}
                  </span>
                  <span style={{ background: "#e2e8f0", padding: "2px 8px", borderRadius: "6px", fontWeight: "700", color: "#334155" }}>
                    Section: {selectedEvent.section_id || "All"}
                  </span>
                </div>
              </div>

              {previewLoading ? (
                <div style={{ textAlign: "center", padding: "40px", color: "#64748b", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <RefreshCw size={18} className="animate-spin text-blue-600" /> Calculating eligible students...
                </div>
              ) : previewData ? (
                <div style={{ marginTop: "18px" }}>
                  {/* Stats Summary Cards */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "16px" }}>
                    <div className="insta-stat-card" style={{ background: "#eff6ff", padding: "14px 10px", borderRadius: "12px", textAlign: "center", border: "1.5px solid #bfdbfe", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: "28px", height: "28px", borderRadius: "8px", background: "#dbeafe", color: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "4px" }}>
                        <Users size={15} />
                      </div>
                      <div style={{ fontSize: "10px", fontWeight: "800", color: "#1d4ed8", textTransform: "uppercase", letterSpacing: "0.5px" }}>Total Eligible</div>
                      <div className="kpi-value" style={{ fontSize: "24px", fontWeight: "800", color: "#1e40af", marginTop: "2px" }}>{previewData.total_eligible}</div>
                    </div>
                    <div className="insta-stat-card" style={{ background: "#f0fdf4", padding: "14px 10px", borderRadius: "12px", textAlign: "center", border: "1.5px solid #bbf7d0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: "28px", height: "28px", borderRadius: "8px", background: "#dcfce7", color: "#16a34a", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "4px" }}>
                        <CheckCircle2 size={15} />
                      </div>
                      <div style={{ fontSize: "10px", fontWeight: "800", color: "#15803d", textTransform: "uppercase", letterSpacing: "0.5px" }}>Valid Emails</div>
                      <div className="kpi-value" style={{ fontSize: "24px", fontWeight: "800", color: "#166534", marginTop: "2px" }}>{previewData.valid_email_count}</div>
                    </div>
                    <div className="insta-stat-card" style={{ background: "#fef2f2", padding: "14px 10px", borderRadius: "12px", textAlign: "center", border: "1.5px solid #fecaca", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: "28px", height: "28px", borderRadius: "8px", background: "#fee2e2", color: "#dc2626", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "4px" }}>
                        <AlertCircle size={15} />
                      </div>
                      <div style={{ fontSize: "10px", fontWeight: "800", color: "#b91c1c", textTransform: "uppercase", letterSpacing: "0.5px" }}>Invalid / Missing</div>
                      <div className="kpi-value" style={{ fontSize: "24px", fontWeight: "800", color: "#991b1b", marginTop: "2px" }}>{previewData.invalid_email_count}</div>
                    </div>
                  </div>

                  {/* View Students Toggle */}
                  <button
                    className="btn-insta-secondary"
                    style={{ width: "100%", marginBottom: "12px", fontSize: "13px", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
                    onClick={() => setShowStudentList(!showStudentList)}
                  >
                    <span>{showStudentList ? "▲ Hide Eligible Student List" : "▼ View Eligible Students List (" + previewData.students.length + ")"}</span>
                  </button>

                  {showStudentList && (
                    <div style={{ maxHeight: "180px", overflowY: "auto", border: "1.5px solid #e2e8f0", borderRadius: "12px", padding: "6px", background: "#f8fafc", marginBottom: "16px" }}>
                      <table style={{ width: "100%", fontSize: "12px", borderCollapse: "collapse" }}>
                        <thead>
                          <tr style={{ background: "#e2e8f0", textAlign: "left" }}>
                            <th style={{ padding: "8px 10px", borderRadius: "6px 0 0 6px", whiteSpace: "nowrap" }}>Name</th>
                            <th style={{ padding: "8px 10px", whiteSpace: "nowrap" }}>VH Number</th>
                            <th style={{ padding: "8px 10px", borderRadius: "0 6px 6px 0", whiteSpace: "nowrap" }}>Email</th>
                          </tr>
                        </thead>
                        <tbody>
                          {previewData.students.map((st, idx) => (
                            <tr key={idx} style={{ borderBottom: "1px solid #e2e8f0" }}>
                              <td style={{ padding: "8px 10px", fontWeight: "600", color: "#1e293b", whiteSpace: "nowrap" }}>{st.name}</td>
                              <td className="vh-number" style={{ padding: "8px 10px", color: "#475569", whiteSpace: "nowrap" }}>{st.vh_number || "—"}</td>
                              <td style={{ padding: "8px 10px", fontWeight: "600", color: st.email ? "#16a34a" : "#dc2626", whiteSpace: "nowrap" }}>{st.email || "Missing"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "16px", paddingTop: "14px", borderTop: "1px solid #e2e8f0" }}>
                    <button className="btn-insta-secondary" onClick={() => setShowPreviewModal(false)}>Cancel</button>
                    <button className="btn-insta-gradient" onClick={confirmOpenRegistration} disabled={loading}>
                      {loading ? (
                        <>
                          <RefreshCw size={15} className="animate-spin" /> Opening...
                        </>
                      ) : (
                        <>
                          <Send size={15} /> Open Registration & Send {previewData.valid_email_count} Invitations
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* ================= EMAIL DELIVERY DASHBOARD MODAL ================= */}
      {showDeliveryModal && selectedEvent && (
        <div className="insta-modal-overlay" onClick={() => setShowDeliveryModal(false)}>
          <div className="insta-modal-wrapper" style={{ maxWidth: "660px" }} onClick={(e) => e.stopPropagation()}>
            <div className="insta-modal-card">
              <button
                className="insta-close-btn"
                onClick={() => setShowDeliveryModal(false)}
                title="Close"
              >
                <X size={18} />
              </button>

              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
                <div style={{
                  background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
                  width: "40px",
                  height: "40px",
                  borderRadius: "12px",
                  color: "#ffffff",
                  boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  <MailCheck size={22} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: "19px", fontWeight: "800", color: "#0f172a", letterSpacing: "-0.3px" }}>
                    Email Delivery & Registration Dashboard
                  </h2>
                  <p style={{ fontSize: "13px", color: "#64748b", margin: "2px 0 0 0" }}>
                    Track mail delivery status and student registrations for <strong>{selectedEvent.event_name}</strong>
                  </p>
                </div>
              </div>

              {deliveryLoading ? (
                <div style={{ textAlign: "center", padding: "40px", color: "#64748b", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <RefreshCw size={18} className="animate-spin text-blue-600" /> Loading delivery stats...
                </div>
              ) : deliveryData ? (
                <div style={{ marginTop: "16px" }}>
                  {/* Delivery Stats Row (5 Rich KPI Cards with Icon Badges) */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "10px", marginBottom: "18px" }}>
                    {/* Eligible */}
                    <div className="insta-stat-card" style={{ background: "#f8fafc", padding: "12px 6px", borderRadius: "12px", textAlign: "center", border: "1.5px solid #cbd5e1", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: "26px", height: "26px", borderRadius: "7px", background: "#e2e8f0", color: "#475569", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "4px" }}>
                        <Users size={14} />
                      </div>
                      <div style={{ fontSize: "10px", fontWeight: "800", color: "#64748b", letterSpacing: "0.4px" }}>ELIGIBLE</div>
                      <div className="kpi-value" style={{ fontSize: "20px", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>{deliveryData.stats.eligible}</div>
                    </div>

                    {/* Sent */}
                    <div className="insta-stat-card" style={{ background: "#f0fdf4", padding: "12px 6px", borderRadius: "12px", textAlign: "center", border: "1.5px solid #bbf7d0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: "26px", height: "26px", borderRadius: "7px", background: "#dcfce7", color: "#16a34a", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "4px" }}>
                        <Send size={14} />
                      </div>
                      <div style={{ fontSize: "10px", fontWeight: "800", color: "#166534", letterSpacing: "0.4px" }}>SENT</div>
                      <div className="kpi-value" style={{ fontSize: "20px", fontWeight: "800", color: "#15803d", marginTop: "2px" }}>{deliveryData.stats.sent}</div>
                    </div>

                    {/* Failed */}
                    <div className="insta-stat-card" style={{ background: "#fef2f2", padding: "12px 6px", borderRadius: "12px", textAlign: "center", border: "1.5px solid #fecaca", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: "26px", height: "26px", borderRadius: "7px", background: "#fee2e2", color: "#dc2626", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "4px" }}>
                        <XCircle size={14} />
                      </div>
                      <div style={{ fontSize: "10px", fontWeight: "800", color: "#991b1b", letterSpacing: "0.4px" }}>FAILED</div>
                      <div className="kpi-value" style={{ fontSize: "20px", fontWeight: "800", color: "#b91c1c", marginTop: "2px" }}>{deliveryData.stats.failed}</div>
                    </div>

                    {/* Pending */}
                    <div className="insta-stat-card" style={{ background: "#fffbeb", padding: "12px 6px", borderRadius: "12px", textAlign: "center", border: "1.5px solid #fde68a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: "26px", height: "26px", borderRadius: "7px", background: "#fef3c7", color: "#d97706", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "4px" }}>
                        <Clock size={14} />
                      </div>
                      <div style={{ fontSize: "10px", fontWeight: "800", color: "#92400e", letterSpacing: "0.4px" }}>PENDING</div>
                      <div className="kpi-value" style={{ fontSize: "20px", fontWeight: "800", color: "#b45309", marginTop: "2px" }}>{deliveryData.stats.pending}</div>
                    </div>

                    {/* Registered */}
                    <div className="insta-stat-card" style={{ background: "#eff6ff", padding: "12px 6px", borderRadius: "12px", textAlign: "center", border: "1.5px solid #bfdbfe", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: "26px", height: "26px", borderRadius: "7px", background: "#dbeafe", color: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "4px" }}>
                        <UserCheck size={14} />
                      </div>
                      <div style={{ fontSize: "10px", fontWeight: "800", color: "#1e40af", letterSpacing: "0.4px" }}>REGISTERED</div>
                      <div className="kpi-value" style={{ fontSize: "20px", fontWeight: "800", color: "#1d4ed8", marginTop: "2px" }}>{deliveryData.stats.registered}</div>
                    </div>
                  </div>

                  {/* Actions & Controls */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                    <div style={{ fontSize: "13px", fontWeight: "700", color: "#334155", display: "flex", alignItems: "center", gap: "6px" }}>
                      <Mail size={15} className="text-slate-500" />
                      Recipient Logs ({deliveryData.recipients ? deliveryData.recipients.length : 0})
                    </div>
                    {deliveryData.stats.failed > 0 && (
                      <button className="btn-insta-secondary" onClick={handleRetryFailedEmails} disabled={retryingMail} style={{ fontSize: "12px", padding: "6px 12px", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <RefreshCw size={13} className={retryingMail ? "animate-spin" : ""} />
                        {retryingMail ? "Retrying..." : `Retry ${deliveryData.stats.failed} Failed Emails`}
                      </button>
                    )}
                  </div>

                  {/* Recipients Log Table with single-line cell wrapping */}
                  <div style={{ maxHeight: "280px", overflowY: "auto", overflowX: "auto", border: "1.5px solid #e2e8f0", borderRadius: "12px", background: "#ffffff" }}>
                    <table style={{ width: "100%", fontSize: "12px", borderCollapse: "collapse" }}>
                      <thead>
                        <tr style={{ background: "#0f172a", color: "#ffffff", textAlign: "left" }}>
                          <th style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>Student</th>
                          <th style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>VH Number</th>
                          <th style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>Email</th>
                          <th style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>Delivery Status</th>
                          <th style={{ padding: "10px 12px", textAlign: "center", whiteSpace: "nowrap" }}>Attempts</th>
                          <th style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>Registration</th>
                          <th style={{ padding: "10px 12px", textAlign: "center", whiteSpace: "nowrap" }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {deliveryData.recipients && deliveryData.recipients.length > 0 ? (
                          deliveryData.recipients.map((rec) => (
                            <tr key={rec.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                              <td style={{ padding: "10px 12px", fontWeight: "600", color: "#1e293b", whiteSpace: "nowrap" }}>{rec.student_name}</td>
                              <td className="vh-number" style={{ padding: "10px 12px", color: "#475569", whiteSpace: "nowrap" }}>{rec.vh_number || "—"}</td>
                              <td style={{ padding: "10px 12px", color: "#334155", whiteSpace: "nowrap" }}>{rec.email}</td>
                              <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                                <Badge
                                  label={rec.delivery_status}
                                  type={rec.delivery_status === "SENT" ? "success" : rec.delivery_status === "FAILED" ? "danger" : "warning"}
                                  icon={rec.delivery_status === "SENT" ? CheckCircle2 : rec.delivery_status === "FAILED" ? XCircle : Clock}
                                />
                              </td>
                              <td style={{ padding: "10px 12px", textAlign: "center", fontWeight: "600", whiteSpace: "nowrap" }}>{rec.attempts}</td>
                              <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                                <Badge
                                  label={rec.is_registered ? "Registered" : "Not Registered"}
                                  type={rec.is_registered ? "info" : "default"}
                                  icon={rec.is_registered ? UserCheck : UserX}
                                />
                              </td>
                              <td style={{ padding: "10px 12px", textAlign: "center", whiteSpace: "nowrap" }}>
                                {rec.delivery_status !== "SENT" ? (
                                  <button
                                    onClick={() => handleResendSingleEmail(rec.student_id, rec.email)}
                                    disabled={resendingStudentId === rec.student_id}
                                    className="btn-insta-secondary"
                                    style={{
                                      padding: "4px 10px",
                                      fontSize: "11px",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "4px",
                                    }}
                                  >
                                    <RefreshCw size={11} className={resendingStudentId === rec.student_id ? "animate-spin" : ""} />
                                    {resendingStudentId === rec.student_id ? "Sending..." : "Resend Email"}
                                  </button>
                                ) : (
                                  <span style={{ color: "#10b981", fontSize: "11px", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                    <CheckCircle2 size={13} /> Delivered
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="7" style={{ textAlign: "center", padding: "24px", color: "#64748b" }}>
                              No delivery logs recorded yet. Click "Open Registration" to start mail delivery.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const sectionHeading = {
  fontSize: "16px",
  fontWeight: "700",
  marginTop: "-2px",
  marginBottom: "20px",
  color: "#111827",
};

/* ================= ANIMATIONS ================= */
const animationStyles = `
  @keyframes pulse {
    0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.4); transform: scale(1); }
    50% { box-shadow: 0 0 0 8px rgba(34, 197, 94, 0); transform: scale(1.02); }
    100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); transform: scale(1); }
  }
  .upload-success {
    animation: pulse 0.4s ease-out;
    border-color: #22c55e !important;
    background-color: #f0fdf4 !important;
    color: #15803d !important;
  }
  .event-types-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
  .filters-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
  .search-actions-flex {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 12px;
  }
  @media (max-width: 768px) {
    .filters-grid {
      grid-template-columns: 1fr;
    }
    .search-actions-flex {
      flex-direction: column;
      align-items: stretch;
    }
    .search-actions-flex input {
      width: 100% !important;
    }
    .event-types-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }
  }
  @media (max-width: 350px) {
    .filters-grid {
      gap: 10px;
    }
    .filters-grid select, 
    .filters-grid div {
      font-size: 12px !important;
    }
    .search-actions-flex {
      gap: 10px;
    }
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.appendChild(document.createTextNode(animationStyles));
  document.head.appendChild(style);
}

export default AdminEvents;