import { useState, useEffect, useCallback } from "react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import API_BASE_URL from "../../config/api";
import { formatDateTime } from "../../utils/dateUtils";

/* ================= FILTER OPTIONS ================= */
const DEPARTMENTS = ["CSE", "CSE_AIML", "AIDS", "IT", "ECE", "CIVIL", "BIO", "MECH", "CHEM"];
const ACADEMIC_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
const SECTIONS = ["A Section", "B Section", "C Section"];

/* ================= SHARED STYLE ================= */
const inputStyle = {
  padding: "8px 10px",
  border: "1px solid #d1d5db",
  borderRadius: "6px",
  fontSize: "13px",
};

/* ================= MOCK DATA (MOVED OUTSIDE) ================= */
const MOCK_REGISTRATIONS = [
  {
    id: 1,
    roll: "22AD01",
    name: "Harsha M",
    email: "harsha@college.edu",
    dept: "AI & DS",
    year: "2nd Year",
    time: "12 Jan 10:32",
    status: "Pending",
  },
  {
    id: 2,
    roll: "22AD07",
    name: "Ananya K",
    email: "ananya@college.edu",
    dept: "AI & DS",
    year: "3rd Year",
    time: "12 Jan 10:40",
    status: "Approved",
  },
];

function AdminRegistrations() {
  /* ================= STATE ================= */
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewStudent, setViewStudent] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const selectedEventObj = events.find((e) => e.id == selectedEvent);
  const isEventLive = selectedEventObj?.status === "LIVE";

  /* ================= FETCH REGISTRATIONS ================= */
  const [registrations, setRegistrations] = useState([]);

  const fetchRegistrations = useCallback(async (eventId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/registrations/list.php?event_id=${eventId}`);
      const result = await response.json();
      if (result.status === "success") {
        setRegistrations(result.data);
      }
    } catch (error) {
      console.error("Error fetching registrations:", error);
    }
  }, []);

  /* ================= FETCH EVENTS ================= */
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/events/list.php`);
        const result = await response.json();
        if (result.status === "success") {
          setEvents(result.data);

          // Check for event_id in URL
          const params = new URLSearchParams(window.location.search);
          const eventId = params.get("event_id");
          if (eventId) {
            setSelectedEvent(eventId);
            fetchRegistrations(eventId);
          }
        }
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };
    fetchEvents();
  }, [fetchRegistrations]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  /* ================= DECISION HANDLER ================= */
  /* ================= BULK ACTION HANDLER ================= */
  const handleBulkAction = async () => {
    if (!selectedEvent) return;

    const pendingRegs = registrations.filter(r => r.status === 'Pending');
    if (pendingRegs.length === 0) {
      alert("No pending registrations to approve.");
      return;
    }

    if (!confirm(`Are you sure you want to approve ALL ${pendingRegs.length} pending registrations for this event?`)) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/api/registrations/bulk_decision.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_id: selectedEvent,
          decision: 'APPROVED'
        })
      });

      const result = await response.json();
      if (result.status === "success") {
        alert(result.message);
        fetchRegistrations(selectedEvent);
        setSelectedIds([]);
      } else {
        alert("Failed: " + result.message);
      }
    } catch (error) {
      alert("Error processing bulk approval");
      console.error(error);
    }
  };

  const applyDecision = async (type, reg) => {
    const decision = type === "approve" ? "APPROVED" : "REJECTED";

    try {
      const response = await fetch(`${API_BASE_URL}/api/registrations/decision.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registration_id: reg.id,
          decision: decision
        })
      });

      const result = await response.json();
      if (result.status === "success") {
        alert(result.message);
        fetchRegistrations(selectedEvent);
      } else {
        alert("Failed: " + result.message);
      }
    } catch (error) {
      alert("Error updating registration");
      console.error(error);
    }

    setConfirmAction(null);
  };

  /* ================= TABLE ================= */
  const columns = [
    "☐",
    "Roll No",
    "Student Name",
    "Department",
    "Year",
    "Registered On",
    "Status",
    "Actions",
  ];

  const tableData = registrations
    .filter((reg) => reg.status !== "Rejected")
    .map((reg) => {
      const isPending = reg.status === "Pending";
      const locked = isEventLive;

      return [
        <input
          key={reg.id}
          type="checkbox"
          disabled={!isPending || locked}
          checked={selectedIds.includes(reg.id)}
          onChange={() => toggleSelect(reg.id)}
        />,
        reg.roll,
        reg.name,
        reg.dept,
        reg.year,
        formatDateTime(reg.time),
        <Badge
          label={reg.status}
          type={
            reg.status === "Approved"
              ? "success"
              : reg.status === "Rejected"
                ? "error"
                : "warning"
          }
        />,
        (isPending || reg.status === "Approved") && !locked ? (
          <div style={{ display: "flex", gap: "6px" }}>
            {isPending && (
              <Button size="sm" onClick={() => setConfirmAction({ type: "approve", target: reg })}>
                Approve
              </Button>
            )}
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setConfirmAction({ type: "reject", target: reg })}
            >
              {reg.status === "Approved" ? "Cancel" : "Reject"}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setViewStudent(reg)}>
              View
            </Button>
          </div>
        ) : (
          <Button size="sm" variant="secondary" onClick={() => setViewStudent(reg)}>
            View
          </Button>
        ),
      ];
    });

  return (
    <>
      {/* ================= HEADER ================= */}
      <Card>
        <div className="header-flex">
          <div>
            <div style={{ fontSize: "20px", fontWeight: "700" }}>
              Registrations
            </div>
            <div style={{ fontSize: "13px", color: "#6b7280" }}>
              Event-wise student approval management
            </div>
          </div>

          <select
            style={{ ...inputStyle, minWidth: "260px" }}
            value={selectedEvent}
            onChange={(e) => {
              const eventId = e.target.value;
              setSelectedEvent(eventId);
              setSelectedIds([]);
              if (eventId) {
                fetchRegistrations(eventId);
              } else {
                setRegistrations([]);
              }
            }}
          >
            <option value="">Select Event</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.event_name}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* ================= LIVE LOCK NOTICE ================= */}
      {isEventLive && (
        <Card>
          <div style={{ color: "#b91c1c", fontSize: "13px", fontWeight: "500" }}>
            This event is LIVE. Registrations are locked.
          </div>
        </Card>
      )}

      {/* ================= TABLE ================= */}
      {registrations.length > 0 && (
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 style={{ ...sectionHeading, marginBottom: 0 }}>Student Registrations</h3>
            <div style={{ display: "flex", gap: "10px" }}>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  if (selectedEvent) {
                    window.open(`${API_BASE_URL}/api/registrations/export_participants_pdf.php?event_id=${selectedEvent}`, '_blank');
                  }
                }}
                disabled={registrations.filter(r => r.status === 'Approved').length === 0}
              >
                Download Participants
              </Button>
              <Button
                size="sm"
                onClick={() => handleBulkAction('approve_all')}
                disabled={registrations.filter(r => r.status === 'Pending').length === 0 || isEventLive}
              >
                Approve All
              </Button>
            </div>
          </div>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* ================= VIEW MODAL ================= */}
      {viewStudent && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "8px", width: "420px" }}>
            <h3>Student Registration Details</h3>
            <div style={{ fontSize: "13px", lineHeight: "1.8", marginTop: "12px" }}>
              <div><strong>Name:</strong> {viewStudent.name}</div>
              <div><strong>Roll:</strong> {viewStudent.roll}</div>
              <div><strong>Email:</strong> {viewStudent.email}</div>
              <div><strong>Semester:</strong> {viewStudent.semester}</div>
              <div><strong>Mobile:</strong> {viewStudent.mobile_number}</div>
              <div><strong>Status:</strong> {viewStudent.status}</div>
            </div>
            <div style={{ textAlign: "right", marginTop: "16px" }}>
              <Button variant="secondary" onClick={() => setViewStudent(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CONFIRM MODAL ================= */}
      {confirmAction && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "8px", width: "420px" }}>
            <h3>
              {confirmAction.type === "approve"
                ? "Approve Registration"
                : (confirmAction.target.status === "Approved" ? "Cancel Registration" : "Reject Registration")}
            </h3>
            <p style={{ fontSize: "13px", marginTop: "8px" }}>
              {confirmAction.type === "approve"
                ? "Approved students will be eligible for attendance, feedback, and certificates."
                : (confirmAction.target.status === "Approved"
                  ? "Are you sure you want to cancel this approved registration? The student will be notified."
                  : "The student will be politely informed and encouraged for future events.")}
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px" }}>
              <Button variant="secondary" onClick={() => setConfirmAction(null)}>Cancel</Button>
              <Button onClick={() => applyDecision(confirmAction.type, confirmAction.target)}>
                Confirm
              </Button>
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

/* ================= RESPONSIVE STYLES ================= */
const responsiveStyles = `
  .header-flex {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  @media (max-width: 768px) {
    .header-flex {
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
    }
    .header-flex select {
      width: 100% !important;
      min-width: unset !important;
    }
  }
`;

if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.appendChild(document.createTextNode(responsiveStyles));
  document.head.appendChild(style);
}

export default AdminRegistrations;