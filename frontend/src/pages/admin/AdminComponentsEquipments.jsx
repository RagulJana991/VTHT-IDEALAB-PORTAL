import React, { useState, useEffect } from "react";
import { 
  Package, 
  DoorOpen, 
  Archive, 
  Plus, 
  Minus, 
  Trash2, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Pencil, 
  Save, 
  ChevronLeft, 
  ChevronRight, 
  History, 
  Clock, 
  User, 
  UserCheck, 
  Calendar, 
  FileText, 
  Layers, 
  Check, 
  ArrowDownCircle, 
  ArrowUpCircle,
  RotateCcw,
  Tag,
  Hash,
  Users
} from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import API_BASE_URL from "../../config/api";

export default function AdminComponentsEquipments() {
  // Navigation tab: 'inventory' | 'logs'
  const [activeTab, setActiveTab] = useState("inventory");

  // Input fields state for adding component
  const [formData, setFormData] = useState({
    componentName: "",
    roomNumber: "",
    cupboardNumber: "",
    quantity: 1
  });

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [notification, setNotification] = useState(null);

  // Modals state
  // 1. Edit component
  const [editingItem, setEditingItem] = useState(null);
  const [editFormData, setEditFormData] = useState({
    componentName: "",
    roomNumber: "",
    cupboardNumber: "",
    quantity: 1
  });
  const [updating, setUpdating] = useState(false);

  // 2. Quantity adjustment modal (Reduce/Issue OR Add/Return)
  const [adjustModal, setAdjustModal] = useState({
    isOpen: false,
    item: null,
    type: "reduce", // 'reduce' | 'add'
    quantity: 1,
    personName: "",
    justification: "",
    date: new Date().toISOString().split("T")[0],
    isReturn: true,
    submitting: false
  });

  // Borrowers for selected component (students given this component)
  const [borrowersList, setBorrowersList] = useState([]);
  const [borrowersLoading, setBorrowersLoading] = useState(false);
  const [registeredStudents, setRegisteredStudents] = useState([]);
  const [returnNameMode, setReturnNameMode] = useState("dropdown"); // 'dropdown' | 'manual'

  // 3. History modal for single component
  const [historyModal, setHistoryModal] = useState({
    isOpen: false,
    item: null,
    loading: false,
    logs: []
  });

  // 4. Overall transactions log tab
  const [allLogs, setAllLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logFilter, setLogFilter] = useState("all"); // 'all' | 'ISSUE' | 'RETURN'
  const [logSearch, setLogSearch] = useState("");

  // Pagination State for inventory table
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Fetch components from database
  const fetchComponents = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/components/list.php?role=admin`);
      const result = await res.json();
      if (result.status === "success" && Array.isArray(result.data)) {
        const formatted = result.data.map((item) => ({
          id: item.id,
          componentName: item.component_name,
          roomNumber: item.room_number,
          cupboardNumber: item.cupboard_number,
          quantity: item.quantity !== undefined && item.quantity !== null ? Number(item.quantity) : 1,
          isAvailable: item.is_available === 1 || item.is_available === "1",
          createdAt: item.created_at ? new Date(item.created_at).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
          }) : "Just now"
        }));
        setItems(formatted);
      }
    } catch (err) {
      console.warn("Could not fetch components from API, checking local storage:", err);
      const saved = localStorage.getItem("aicte_components_equipments");
      if (saved) setItems(JSON.parse(saved));
    } finally {
      setLoading(false);
    }
  };

  // Fetch overall transaction logs
  const fetchAllLogs = async () => {
    setLogsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/components/transactions.php?limit=200`);
      const result = await res.json();
      if (result.status === "success" && Array.isArray(result.data)) {
        setAllLogs(result.data);
      }
    } catch (err) {
      console.error("Failed to fetch transaction logs:", err);
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    fetchComponents();
  }, []);

  useEffect(() => {
    if (activeTab === "logs") {
      fetchAllLogs();
    }
  }, [activeTab]);

  const showNotification = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3800);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.componentName.trim()) {
      showNotification("Please enter a component name.", "error");
      return;
    }
    if (!formData.roomNumber.trim()) {
      showNotification("Please enter a room number.", "error");
      return;
    }
    if (!formData.cupboardNumber.trim()) {
      showNotification("Please enter a cupboard number.", "error");
      return;
    }

    const qty = Math.max(1, parseInt(formData.quantity, 10) || 1);

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/components/add.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          component_name: formData.componentName.trim(),
          room_number: formData.roomNumber.trim(),
          cupboard_number: formData.cupboardNumber.trim(),
          quantity: qty
        })
      });
      const result = await res.json();

      if (result.status === "success") {
        const newItem = {
          id: result.data.id,
          componentName: result.data.component_name,
          roomNumber: result.data.room_number,
          cupboardNumber: result.data.cupboard_number,
          quantity: result.data.quantity || qty,
          isAvailable: true,
          createdAt: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
          })
        };
        setItems((prev) => [newItem, ...prev]);
        setFormData({ componentName: "", roomNumber: "", cupboardNumber: "", quantity: 1 });
        showNotification(`Component added successfully with quantity of ${qty}!`, "success");
      } else {
        showNotification(result.message || "Failed to add component", "error");
      }
    } catch (err) {
      console.error(err);
      // Fallback local save
      const newItem = {
        id: Date.now(),
        componentName: formData.componentName.trim(),
        roomNumber: formData.roomNumber.trim(),
        cupboardNumber: formData.cupboardNumber.trim(),
        quantity: qty,
        isAvailable: true,
        createdAt: "Just now"
      };
      setItems((prev) => [newItem, ...prev]);
      setFormData({ componentName: "", roomNumber: "", cupboardNumber: "", quantity: 1 });
      showNotification("Component added locally.", "success");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this component?")) return;
    try {
      await fetch(`${API_BASE_URL}/api/components/delete.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
    } catch (err) {
      console.error(err);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
    showNotification("Component removed.", "info");
  };

  // Edit Handlers
  const startEdit = (item) => {
    setEditingItem(item);
    setEditFormData({
      componentName: item.componentName,
      roomNumber: item.roomNumber,
      cupboardNumber: item.cupboardNumber,
      quantity: item.quantity
    });
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingItem) return;

    if (!editFormData.componentName.trim() || !editFormData.roomNumber.trim() || !editFormData.cupboardNumber.trim()) {
      showNotification("All fields are required.", "error");
      return;
    }

    const updatedQty = Math.max(0, parseInt(editFormData.quantity, 10) || 0);

    setUpdating(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/components/update.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingItem.id,
          component_name: editFormData.componentName.trim(),
          room_number: editFormData.roomNumber.trim(),
          cupboard_number: editFormData.cupboardNumber.trim(),
          quantity: updatedQty
        })
      });
      const result = await res.json();

      if (result.status === "success") {
        setItems((prev) =>
          prev.map((it) =>
            it.id === editingItem.id
              ? {
                  ...it,
                  componentName: editFormData.componentName.trim(),
                  roomNumber: editFormData.roomNumber.trim(),
                  cupboardNumber: editFormData.cupboardNumber.trim(),
                  quantity: updatedQty,
                  isAvailable: updatedQty > 0
                }
              : it
          )
        );
        setEditingItem(null);
        showNotification("Component updated successfully!", "success");
      } else {
        showNotification(result.message || "Failed to update component", "error");
      }
    } catch (err) {
      console.error(err);
      setItems((prev) =>
        prev.map((it) =>
          it.id === editingItem.id
            ? {
                ...it,
                componentName: editFormData.componentName.trim(),
                roomNumber: editFormData.roomNumber.trim(),
                cupboardNumber: editFormData.cupboardNumber.trim(),
                quantity: updatedQty,
                isAvailable: updatedQty > 0
              }
            : it
        )
      );
      setEditingItem(null);
      showNotification("Component updated locally.", "success");
    } finally {
      setUpdating(false);
    }
  };

  // Quantity Adjustment Modal Handlers (+ / -)
  const openAdjustModal = async (item, type) => {
    const today = new Date().toISOString().split("T")[0];
    setReturnNameMode("dropdown");
    setAdjustModal({
      isOpen: true,
      item,
      type, // 'reduce' (minus/issue) or 'add' (plus/return)
      quantity: 1,
      personName: "",
      justification: type === "reduce" ? "" : "Returned Component",
      date: today,
      isReturn: true,
      submitting: false
    });

    setBorrowersLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/components/borrowers.php?component_id=${item.id}`);
      const result = await res.json();
      if (result.status === "success") {
        const borrowers = Array.isArray(result.borrowers) ? result.borrowers : [];
        setBorrowersList(borrowers);
        if (Array.isArray(result.registered_students)) {
          setRegisteredStudents(result.registered_students);
        }

        // If returning and borrowers exist with pending quantity, auto-select the top one
        if (type === "add" && borrowers.length > 0) {
          const topPending = borrowers.find((b) => b.pending_quantity > 0) || borrowers[0];
          if (topPending) {
            setAdjustModal((prev) => ({
              ...prev,
              personName: topPending.person_name,
              quantity: Math.max(1, topPending.pending_quantity || 1),
              justification: `Returned Component by ${topPending.person_name}${topPending.last_issued_date ? ` (Issued: ${topPending.last_issued_date})` : ""}`
            }));
          }
        }
      } else {
        setBorrowersList([]);
      }
    } catch (e) {
      console.error("Failed to load borrowers:", e);
      setBorrowersList([]);
    } finally {
      setBorrowersLoading(false);
    }
  };

  // Handle student selection from dropdown during return
  const handleBorrowerSelect = (e) => {
    const selectedVal = e.target.value;
    if (selectedVal === "__manual__") {
      setReturnNameMode("manual");
      setAdjustModal((prev) => ({ ...prev, personName: "" }));
      return;
    }

    const found = borrowersList.find((b) => b.person_name === selectedVal);
    if (found) {
      const defaultQty = found.pending_quantity > 0 ? found.pending_quantity : 1;
      const formattedDate = found.last_issued_date ? ` (Issued: ${found.last_issued_date})` : "";
      setAdjustModal((prev) => ({
        ...prev,
        personName: found.person_name,
        quantity: defaultQty,
        justification: `Returned Component by ${found.person_name}${formattedDate}`
      }));
    } else {
      setAdjustModal((prev) => ({
        ...prev,
        personName: selectedVal
      }));
    }
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    const { item, type, quantity, personName, justification, date, isReturn } = adjustModal;
    if (!item) return;

    const qty = parseInt(quantity, 10);
    if (!qty || qty <= 0) {
      showNotification("Please enter a valid quantity greater than 0.", "error");
      return;
    }

    if (type === "reduce") {
      if (qty > item.quantity) {
        showNotification(`Cannot reduce ${qty}. Only ${item.quantity} currently in stock.`, "error");
        return;
      }
      if (!personName.trim()) {
        showNotification("Please specify for whom you are giving this component.", "error");
        return;
      }
      if (!justification.trim()) {
        showNotification("Please provide a justification for reducing this component.", "error");
        return;
      }
    } else {
      // Type is add
      if (!personName.trim()) {
        showNotification("Please select or enter the student returning the component.", "error");
        return;
      }
    }

    if (!date) {
      showNotification("Please select the transaction date.", "error");
      return;
    }

    setAdjustModal((prev) => ({ ...prev, submitting: true }));

    try {
      const res = await fetch(`${API_BASE_URL}/api/components/adjust_quantity.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          component_id: item.id,
          action: type,
          quantity: qty,
          person_name: personName.trim(),
          justification: type === "add" && isReturn 
            ? (justification.trim() || `Returned Component by ${personName.trim()}`)
            : justification.trim(),
          transaction_date: date
        })
      });
      const result = await res.json();

      if (result.status === "success") {
        const newQty = result.data.new_quantity;
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? { ...it, quantity: newQty, isAvailable: newQty > 0 }
              : it
          )
        );
        showNotification(result.message || "Quantity updated successfully!", "success");
        setAdjustModal((prev) => ({ ...prev, isOpen: false }));
        // Refresh logs if currently open
        if (activeTab === "logs") {
          fetchAllLogs();
        }
      } else {
        showNotification(result.message || "Failed to adjust quantity.", "error");
      }
    } catch (err) {
      console.error(err);
      // Fallback local update
      const newQty = type === "reduce" ? Math.max(0, item.quantity - qty) : item.quantity + qty;
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id
            ? { ...it, quantity: newQty, isAvailable: newQty > 0 }
            : it
        )
      );
      showNotification("Quantity updated locally.", "success");
      setAdjustModal((prev) => ({ ...prev, isOpen: false }));
    } finally {
      setAdjustModal((prev) => ({ ...prev, submitting: false }));
    }
  };

  // Open Single Component History Modal
  const openComponentHistory = async (item) => {
    setHistoryModal({
      isOpen: true,
      item,
      loading: true,
      logs: []
    });

    try {
      const res = await fetch(`${API_BASE_URL}/api/components/transactions.php?component_id=${item.id}&limit=50`);
      const result = await res.json();
      if (result.status === "success" && Array.isArray(result.data)) {
        setHistoryModal((prev) => ({ ...prev, logs: result.data, loading: false }));
      } else {
        setHistoryModal((prev) => ({ ...prev, logs: [], loading: false }));
      }
    } catch (err) {
      console.error("Failed to load component history:", err);
      setHistoryModal((prev) => ({ ...prev, logs: [], loading: false }));
    }
  };

  // Filtered Inventory Items
  const filteredItems = items.filter(
    (item) =>
      item.componentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.roomNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.cupboardNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredItems.length / pageSize) || 1;
  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, pageSize]);

  // Filtered Logs
  const filteredLogs = allLogs.filter((log) => {
    const matchesFilter = logFilter === "all" || log.action_type === logFilter;
    const matchesSearch =
      (log.component_name || "").toLowerCase().includes(logSearch.toLowerCase()) ||
      (log.person_name || "").toLowerCase().includes(logSearch.toLowerCase()) ||
      (log.justification || "").toLowerCase().includes(logSearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Selected borrower info for display card in Return modal
  const selectedBorrowerInfo = borrowersList.find(b => b.person_name === adjustModal.personName);

  return (
    <div className="admin-components-equipments-page" style={{ padding: "8px 0" }}>
      {/* Toast Notification */}
      {notification && (
        <div
          style={{
            position: "fixed",
            top: "84px",
            right: "24px",
            zIndex: 99999,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "14px 22px",
            borderRadius: "12px",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.08)",
            backgroundColor: notification.type === "error" ? "#fee2e2" : notification.type === "info" ? "#e0f2fe" : "#dcfce7",
            color: notification.type === "error" ? "#991b1b" : notification.type === "info" ? "#075985" : "#166534",
            border: `1.5px solid ${notification.type === "error" ? "#f87171" : notification.type === "info" ? "#38bdf8" : "#4ade80"}`,
            fontSize: "0.925rem",
            fontWeight: "600",
            animation: "fadeIn 0.2s ease-in-out"
          }}
        >
          {notification.type === "error" ? (
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
          ) : (
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          )}
          <span style={{ flex: 1 }}>{notification.msg}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "2px",
              marginLeft: "6px",
              display: "flex",
              alignItems: "center",
              color: "inherit",
              opacity: 0.7,
              transition: "opacity 0.2s"
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Page Header with Tab Navigation */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "24px"
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: "800", color: "#0f172a", margin: 0 }}>
            Components & Equipments
          </h1>
          <p style={{ color: "#64748b", margin: "6px 0 0 0", fontSize: "0.95rem" }}>
            Inventory storage, real-time quantity tracking, and issue/return justification records
          </p>
        </div>

        {/* Tab Buttons */}
        <div
          style={{
            display: "inline-flex",
            backgroundColor: "#f1f5f9",
            padding: "4px",
            borderRadius: "12px",
            border: "1px solid #e2e8f0"
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 18px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: activeTab === "inventory" ? "#ffffff" : "transparent",
              color: activeTab === "inventory" ? "#2563eb" : "#64748b",
              fontWeight: activeTab === "inventory" ? "700" : "600",
              fontSize: "0.875rem",
              cursor: "pointer",
              boxShadow: activeTab === "inventory" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
              transition: "all 0.2s ease"
            }}
          >
            <Package size={16} />
            <span>Components Inventory ({items.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("logs")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 18px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: activeTab === "logs" ? "#ffffff" : "transparent",
              color: activeTab === "logs" ? "#2563eb" : "#64748b",
              fontWeight: activeTab === "logs" ? "700" : "600",
              fontSize: "0.875rem",
              cursor: "pointer",
              boxShadow: activeTab === "logs" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
              transition: "all 0.2s ease"
            }}
          >
            <History size={16} />
            <span>Issue & Return Logs</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: INVENTORY MANAGEMENT */}
      {activeTab === "inventory" && (
        <>
          {/* Input Section Card */}
          <Card
            style={{
              padding: "24px",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              boxShadow: "0 4px 20px -2px rgba(15, 23, 42, 0.05)",
              marginBottom: "28px"
            }}
          >
            <div style={{ marginBottom: "20px" }}>
              <h2 style={{ fontSize: "1.15rem", fontWeight: "700", color: "#1e293b", margin: 0 }}>
                Add Component, Location & Quantity
              </h2>
              <p style={{ color: "#64748b", fontSize: "0.875rem", margin: "4px 0 0 0" }}>
                Specify the component name along with room, cupboard, and initial stock quantity.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "18px",
                  marginBottom: "20px"
                }}
              >
                {/* Input 1: Component Name */}
                <div>
                  <label
                    htmlFor="componentName"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "0.875rem",
                      fontWeight: "600",
                      color: "#334155",
                      marginBottom: "8px"
                    }}
                  >
                    <Package size={16} color="#2563eb" />
                    Component Name *
                  </label>
                  <input
                    id="componentName"
                    name="componentName"
                    type="text"
                    value={formData.componentName}
                    onChange={handleInputChange}
                    placeholder="e.g. Raspberry Pi 5 / Arduino Uno"
                    style={{
                      width: "100%",
                      padding: "11px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.925rem",
                      outline: "none",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                {/* Input 2: Room Number */}
                <div>
                  <label
                    htmlFor="roomNumber"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "0.875rem",
                      fontWeight: "600",
                      color: "#334155",
                      marginBottom: "8px"
                    }}
                  >
                    <DoorOpen size={16} color="#059669" />
                    Room Number *
                  </label>
                  <input
                    id="roomNumber"
                    name="roomNumber"
                    type="text"
                    value={formData.roomNumber}
                    onChange={handleInputChange}
                    placeholder="e.g. F004 / Lab A"
                    style={{
                      width: "100%",
                      padding: "11px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.925rem",
                      outline: "none",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                {/* Input 3: Cupboard Number */}
                <div>
                  <label
                    htmlFor="cupboardNumber"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "0.875rem",
                      fontWeight: "600",
                      color: "#334155",
                      marginBottom: "8px"
                    }}
                  >
                    <Archive size={16} color="#d97706" />
                    Cupboard Number *
                  </label>
                  <input
                    id="cupboardNumber"
                    name="cupboardNumber"
                    type="text"
                    value={formData.cupboardNumber}
                    onChange={handleInputChange}
                    placeholder="e.g. 01 / C-04"
                    style={{
                      width: "100%",
                      padding: "11px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.925rem",
                      outline: "none",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                {/* Input 4: Quantity */}
                <div>
                  <label
                    htmlFor="quantity"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "0.875rem",
                      fontWeight: "600",
                      color: "#334155",
                      marginBottom: "8px"
                    }}
                  >
                    <Hash size={16} color="#7c3aed" />
                    Quantity (Units) *
                  </label>
                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    placeholder="e.g. 5"
                    style={{
                      width: "100%",
                      padding: "11px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.925rem",
                      outline: "none",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      boxSizing: "border-box"
                    }}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "10px",
                    padding: "11px 24px",
                    fontSize: "0.925rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    boxShadow: "0 4px 12px rgba(37, 99, 235, 0.25)",
                    transition: "all 0.2s ease"
                  }}
                >
                  <Plus size={18} />
                  {submitting ? "Adding..." : "Add Component"}
                </button>
              </div>
            </form>
          </Card>

          {/* Recorded Items List / Table */}
          <Card
            style={{
              padding: "24px",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#ffffff",
              boxShadow: "0 4px 20px -2px rgba(15, 23, 42, 0.05)"
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "20px"
              }}
            >
              <div>
                <h2 style={{ fontSize: "1.15rem", fontWeight: "700", color: "#1e293b", margin: 0 }}>
                  Recorded Components ({items.length})
                </h2>
                <p style={{ color: "#64748b", fontSize: "0.875rem", margin: "4px 0 0 0" }}>
                  List of components, current available quantity, and location. Click <strong>+</strong> to add/return or <strong>-</strong> to issue.
                </p>
              </div>

              {items.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    backgroundColor: "#f8fafc",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    padding: "6px 12px",
                    minWidth: "260px"
                  }}
                >
                  <Search size={16} color="#64748b" />
                  <input
                    type="text"
                    placeholder="Search component, room, cupboard..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: "0.875rem",
                      color: "#0f172a",
                      width: "100%"
                    }}
                  />
                </div>
              )}
            </div>

            {items.length === 0 ? (
              <div
                style={{
                  padding: "48px 24px",
                  textAlign: "center",
                  border: "1px dashed #cbd5e1",
                  borderRadius: "12px",
                  backgroundColor: "#f8fafc"
                }}
              >
                <Package size={42} color="#94a3b8" style={{ marginBottom: "12px" }} />
                <h3 style={{ fontSize: "1rem", fontWeight: "600", color: "#475569", margin: "0 0 6px 0" }}>
                  No components recorded yet
                </h3>
                <p style={{ fontSize: "0.875rem", color: "#94a3b8", margin: 0 }}>
                  Fill in the form above to record components with quantity and location.
                </p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div style={{ padding: "32px", textAlign: "center", color: "#64748b" }}>
                No components match your search filter "{searchTerm}".
              </div>
            ) : (
              <>
                <div style={{ overflowX: "auto" }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "separate",
                      borderSpacing: 0,
                      textAlign: "left"
                    }}
                  >
                    <thead>
                      <tr style={{ backgroundColor: "#f8fafc" }}>
                        <th style={{ padding: "12px 16px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #e2e8f0" }}>#</th>
                        <th style={{ padding: "12px 16px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #e2e8f0" }}>Component</th>
                        <th style={{ padding: "12px 16px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #e2e8f0" }}>Room Number</th>
                        <th style={{ padding: "12px 16px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #e2e8f0" }}>Cupboard Number</th>
                        <th style={{ padding: "12px 16px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #e2e8f0" }}>Quantity</th>
                        <th style={{ padding: "12px 16px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #e2e8f0" }}>Date Added</th>
                        <th style={{ padding: "12px 16px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #e2e8f0", textAlign: "right" }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedItems.map((item, index) => {
                        const itemIndex = (currentPage - 1) * pageSize + index + 1;
                        const inStock = item.quantity > 0;
                        return (
                          <tr
                            key={item.id}
                            style={{
                              borderBottom: "1px solid #f1f5f9",
                              transition: "background-color 0.15s ease"
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f8fafc")}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                          >
                            <td style={{ padding: "14px 16px", fontSize: "0.875rem", color: "#94a3b8", fontWeight: "500", borderBottom: "1px solid #f1f5f9" }}>
                              {itemIndex}
                            </td>
                            <td style={{ padding: "14px 16px", fontSize: "0.9rem", color: "#0f172a", fontWeight: "600", borderBottom: "1px solid #f1f5f9" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <div
                                  style={{
                                    width: "32px",
                                    height: "32px",
                                    borderRadius: "8px",
                                    backgroundColor: inStock ? "#eff6ff" : "#fef2f2",
                                    color: inStock ? "#2563eb" : "#ef4444",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0
                                  }}
                                >
                                  <Package size={16} />
                                </div>
                                <span>{item.componentName}</span>
                              </div>
                            </td>
                            <td style={{ padding: "14px 16px", fontSize: "0.875rem", color: "#334155", borderBottom: "1px solid #f1f5f9" }}>
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "5px",
                                  padding: "4px 10px",
                                  borderRadius: "6px",
                                  backgroundColor: "#f0fdf4",
                                  color: "#166534",
                                  fontWeight: "500",
                                  fontSize: "0.825rem"
                                }}
                              >
                                <DoorOpen size={13} />
                                {item.roomNumber}
                              </span>
                            </td>
                            <td style={{ padding: "14px 16px", fontSize: "0.875rem", color: "#334155", borderBottom: "1px solid #f1f5f9" }}>
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "5px",
                                  padding: "4px 10px",
                                  borderRadius: "6px",
                                  backgroundColor: "#fef3c7",
                                  color: "#92400e",
                                  fontWeight: "500",
                                  fontSize: "0.825rem"
                                }}
                              >
                                <Archive size={13} />
                                {item.cupboardNumber}
                              </span>
                            </td>

                            {/* QUANTITY COLUMN WITH + AND - ADJUSTMENT BUTTONS */}
                            <td style={{ padding: "14px 16px", borderBottom: "1px solid #f1f5f9" }}>
                              <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                {/* Minus / Issue Button */}
                                <button
                                  type="button"
                                  onClick={() => openAdjustModal(item, "reduce")}
                                  disabled={item.quantity <= 0}
                                  title={item.quantity <= 0 ? "Out of stock" : "Reduce quantity / Issue component"}
                                  style={{
                                    width: "28px",
                                    height: "28px",
                                    borderRadius: "6px",
                                    border: "1px solid #fecaca",
                                    backgroundColor: item.quantity <= 0 ? "#f1f5f9" : "#fef2f2",
                                    color: item.quantity <= 0 ? "#cbd5e1" : "#dc2626",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: item.quantity <= 0 ? "not-allowed" : "pointer",
                                    transition: "all 0.15s ease"
                                  }}
                                  onMouseEnter={(e) => {
                                    if (item.quantity > 0) {
                                      e.currentTarget.style.backgroundColor = "#fee2e2";
                                      e.currentTarget.style.transform = "scale(1.05)";
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (item.quantity > 0) {
                                      e.currentTarget.style.backgroundColor = "#fef2f2";
                                      e.currentTarget.style.transform = "scale(1)";
                                    }
                                  }}
                                >
                                  <Minus size={14} strokeWidth={2.5} />
                                </button>

                                {/* Quantity Count Badge */}
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    minWidth: "38px",
                                    padding: "4px 8px",
                                    borderRadius: "6px",
                                    fontSize: "0.85rem",
                                    fontWeight: "700",
                                    backgroundColor: inStock ? "#f0fdf4" : "#fef2f2",
                                    color: inStock ? "#15803d" : "#b91c1c",
                                    border: `1px solid ${inStock ? "#bbf7d0" : "#fecaca"}`
                                  }}
                                >
                                  {item.quantity}
                                </span>

                                {/* Plus / Add & Return Button */}
                                <button
                                  type="button"
                                  onClick={() => openAdjustModal(item, "add")}
                                  title="Add quantity / Register returned component"
                                  style={{
                                    width: "28px",
                                    height: "28px",
                                    borderRadius: "6px",
                                    border: "1px solid #bbf7d0",
                                    backgroundColor: "#f0fdf4",
                                    color: "#16a34a",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: "pointer",
                                    transition: "all 0.15s ease"
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = "#dcfce7";
                                    e.currentTarget.style.transform = "scale(1.05)";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = "#f0fdf4";
                                    e.currentTarget.style.transform = "scale(1)";
                                  }}
                                >
                                  <Plus size={14} strokeWidth={2.5} />
                                </button>
                              </div>
                            </td>

                            <td style={{ padding: "14px 16px", fontSize: "0.825rem", color: "#64748b", borderBottom: "1px solid #f1f5f9" }}>
                              {item.createdAt}
                            </td>

                            {/* ACTION BUTTONS: History, Edit, Delete */}
                            <td style={{ padding: "14px 16px", textAlign: "right", borderBottom: "1px solid #f1f5f9" }}>
                              <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                {/* Component History */}
                                <button
                                  type="button"
                                  onClick={() => openComponentHistory(item)}
                                  title="View Issue & Return History"
                                  style={{
                                    border: "none",
                                    backgroundColor: "#f8fafc",
                                    color: "#64748b",
                                    cursor: "pointer",
                                    padding: "6px 9px",
                                    borderRadius: "6px",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "4px",
                                    fontSize: "0.8rem",
                                    fontWeight: "600",
                                    border: "1px solid #e2e8f0",
                                    transition: "all 0.15s ease"
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = "#f1f5f9";
                                    e.currentTarget.style.color = "#0f172a";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = "#f8fafc";
                                    e.currentTarget.style.color = "#64748b";
                                  }}
                                >
                                  <Clock size={13} />
                                  <span>Logs</span>
                                </button>

                                {/* Edit */}
                                <button
                                  type="button"
                                  onClick={() => startEdit(item)}
                                  title="Edit component details"
                                  style={{
                                    border: "none",
                                    backgroundColor: "#f1f5f9",
                                    color: "#0284c7",
                                    cursor: "pointer",
                                    padding: "6px 10px",
                                    borderRadius: "6px",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "4px",
                                    fontSize: "0.8rem",
                                    fontWeight: "600",
                                    transition: "all 0.15s ease"
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = "#e0f2fe";
                                    e.currentTarget.style.color = "#0369a1";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = "#f1f5f9";
                                    e.currentTarget.style.color = "#0284c7";
                                  }}
                                >
                                  <Pencil size={14} />
                                  <span>Edit</span>
                                </button>

                                {/* Delete */}
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  title="Delete component"
                                  style={{
                                    border: "none",
                                    backgroundColor: "transparent",
                                    color: "#94a3b8",
                                    cursor: "pointer",
                                    padding: "6px",
                                    borderRadius: "6px",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    transition: "all 0.15s ease"
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = "#fee2e2";
                                    e.currentTarget.style.color = "#dc2626";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = "transparent";
                                    e.currentTarget.style.color = "#94a3b8";
                                  }}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                    marginTop: "20px",
                    paddingTop: "16px",
                    borderTop: "1px solid #f1f5f9"
                  }}
                >
                  <div style={{ fontSize: "0.875rem", color: "#64748b" }}>
                    Showing{" "}
                    <span style={{ fontWeight: "600", color: "#0f172a" }}>
                      {(currentPage - 1) * pageSize + 1}
                    </span>{" "}
                    to{" "}
                    <span style={{ fontWeight: "600", color: "#0f172a" }}>
                      {Math.min(currentPage * pageSize, filteredItems.length)}
                    </span>{" "}
                    of{" "}
                    <span style={{ fontWeight: "600", color: "#0f172a" }}>
                      {filteredItems.length}
                    </span>{" "}
                    components
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", color: "#64748b" }}>
                      <span>Rows:</span>
                      <select
                        value={pageSize}
                        onChange={(e) => setPageSize(Number(e.target.value))}
                        style={{
                          padding: "4px 8px",
                          borderRadius: "6px",
                          border: "1px solid #cbd5e1",
                          backgroundColor: "#f8fafc",
                          fontSize: "0.85rem",
                          color: "#0f172a",
                          cursor: "pointer",
                          outline: "none"
                        }}
                      >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                      </select>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <button
                        type="button"
                        onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                        disabled={currentPage === 1}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "32px",
                          height: "32px",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          backgroundColor: currentPage === 1 ? "#f1f5f9" : "#ffffff",
                          color: currentPage === 1 ? "#94a3b8" : "#334155",
                          cursor: currentPage === 1 ? "not-allowed" : "pointer"
                        }}
                      >
                        <ChevronLeft size={16} />
                      </button>

                      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                          .filter((page) => {
                            return (
                              page === 1 ||
                              page === totalPages ||
                              Math.abs(page - currentPage) <= 1
                            );
                          })
                          .map((page, idx, arr) => {
                            const showEllipsis = idx > 0 && page - arr[idx - 1] > 1;
                            return (
                              <React.Fragment key={page}>
                                {showEllipsis && (
                                  <span style={{ padding: "0 4px", color: "#94a3b8", fontSize: "0.85rem" }}>…</span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setCurrentPage(page)}
                                  style={{
                                    width: "32px",
                                    height: "32px",
                                    borderRadius: "8px",
                                    border: page === currentPage ? "none" : "1px solid #cbd5e1",
                                    backgroundColor: page === currentPage ? "#2563eb" : "#ffffff",
                                    color: page === currentPage ? "#ffffff" : "#334155",
                                    fontWeight: page === currentPage ? "700" : "500",
                                    fontSize: "0.85rem",
                                    cursor: "pointer"
                                  }}
                                >
                                  {page}
                                </button>
                              </React.Fragment>
                            );
                          })}
                      </div>

                      <button
                        type="button"
                        onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "32px",
                          height: "32px",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          backgroundColor: currentPage === totalPages ? "#f1f5f9" : "#ffffff",
                          color: currentPage === totalPages ? "#94a3b8" : "#334155",
                          cursor: currentPage === totalPages ? "not-allowed" : "pointer"
                        }}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </Card>
        </>
      )}

      {/* VIEW 2: ISSUE & RETURN AUDIT LOGS */}
      {activeTab === "logs" && (
        <Card
          style={{
            padding: "24px",
            borderRadius: "16px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            boxShadow: "0 4px 20px -2px rgba(15, 23, 42, 0.05)"
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "16px",
              marginBottom: "20px"
            }}
          >
            <div>
              <h2 style={{ fontSize: "1.15rem", fontWeight: "700", color: "#1e293b", margin: 0 }}>
                Component Movement & Justification History
              </h2>
              <p style={{ color: "#64748b", fontSize: "0.875rem", margin: "4px 0 0 0" }}>
                Complete register of issued components (with recipient name and justification) and returned components.
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              {/* Filter */}
              <div style={{ display: "flex", gap: "4px", backgroundColor: "#f1f5f9", padding: "3px", borderRadius: "8px" }}>
                <button
                  type="button"
                  onClick={() => setLogFilter("all")}
                  style={{
                    padding: "5px 12px",
                    borderRadius: "6px",
                    border: "none",
                    fontSize: "0.8rem",
                    fontWeight: logFilter === "all" ? "700" : "500",
                    backgroundColor: logFilter === "all" ? "#ffffff" : "transparent",
                    color: logFilter === "all" ? "#0f172a" : "#64748b",
                    cursor: "pointer"
                  }}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setLogFilter("ISSUE")}
                  style={{
                    padding: "5px 12px",
                    borderRadius: "6px",
                    border: "none",
                    fontSize: "0.8rem",
                    fontWeight: logFilter === "ISSUE" ? "700" : "500",
                    backgroundColor: logFilter === "ISSUE" ? "#fee2e2" : "transparent",
                    color: logFilter === "ISSUE" ? "#dc2626" : "#64748b",
                    cursor: "pointer"
                  }}
                >
                  Issues (Given)
                </button>
                <button
                  type="button"
                  onClick={() => setLogFilter("RETURN")}
                  style={{
                    padding: "5px 12px",
                    borderRadius: "6px",
                    border: "none",
                    fontSize: "0.8rem",
                    fontWeight: logFilter === "RETURN" ? "700" : "500",
                    backgroundColor: logFilter === "RETURN" ? "#dcfce7" : "transparent",
                    color: logFilter === "RETURN" ? "#166534" : "#64748b",
                    cursor: "pointer"
                  }}
                >
                  Returns (Returned)
                </button>
              </div>

              {/* Search */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  backgroundColor: "#f8fafc",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  padding: "6px 12px",
                  minWidth: "220px"
                }}
              >
                <Search size={16} color="#64748b" />
                <input
                  type="text"
                  placeholder="Search logs..."
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  style={{
                    border: "none",
                    outline: "none",
                    background: "transparent",
                    fontSize: "0.875rem",
                    color: "#0f172a",
                    width: "100%"
                  }}
                />
              </div>

              {/* Refresh button */}
              <button
                type="button"
                onClick={fetchAllLogs}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#334155",
                  fontSize: "0.8rem",
                  fontWeight: "600",
                  cursor: "pointer"
                }}
              >
                Refresh
              </button>
            </div>
          </div>

          {logsLoading ? (
            <div style={{ textAlign: "center", padding: "48px", color: "#64748b" }}>
              Loading movement history...
            </div>
          ) : filteredLogs.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px", color: "#94a3b8" }}>
              <History size={40} style={{ opacity: 0.5, marginBottom: "8px" }} />
              <p style={{ margin: 0, fontSize: "0.95rem" }}>No movement logs found.</p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "separate",
                  borderSpacing: 0,
                  textAlign: "left"
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: "#f8fafc" }}>
                    <th style={{ padding: "12px 14px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Date</th>
                    <th style={{ padding: "12px 14px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Action</th>
                    <th style={{ padding: "12px 14px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Component</th>
                    <th style={{ padding: "12px 14px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Units</th>
                    <th style={{ padding: "12px 14px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Person Name</th>
                    <th style={{ padding: "12px 14px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Justification / Notes</th>
                    <th style={{ padding: "12px 14px", fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", borderBottom: "1px solid #e2e8f0" }}>Stock Change</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => {
                    const isIssue = log.action_type === "ISSUE";
                    const isReturn = log.action_type === "RETURN";
                    return (
                      <tr
                        key={log.id}
                        style={{ borderBottom: "1px solid #f1f5f9" }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f8fafc")}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                      >
                        <td style={{ padding: "12px 14px", fontSize: "0.85rem", color: "#334155", fontWeight: "600", borderBottom: "1px solid #f1f5f9", whiteSpace: "nowrap" }}>
                          {log.transaction_date ? new Date(log.transaction_date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric"
                          }) : "-"}
                        </td>
                        <td style={{ padding: "12px 14px", borderBottom: "1px solid #f1f5f9" }}>
                          {isIssue ? (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 8px", borderRadius: "6px", backgroundColor: "#fee2e2", color: "#dc2626", fontSize: "0.75rem", fontWeight: "700" }}>
                              <ArrowDownCircle size={13} />
                              ISSUE (GIVEN)
                            </span>
                          ) : isReturn ? (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 8px", borderRadius: "6px", backgroundColor: "#dcfce7", color: "#166534", fontSize: "0.75rem", fontWeight: "700" }}>
                              <ArrowUpCircle size={13} />
                              RETURNED
                            </span>
                          ) : (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 8px", borderRadius: "6px", backgroundColor: "#e0f2fe", color: "#0369a1", fontSize: "0.75rem", fontWeight: "700" }}>
                              <Package size={13} />
                              INITIAL
                            </span>
                          )}
                        </td>
                        <td style={{ padding: "12px 14px", fontSize: "0.875rem", color: "#0f172a", fontWeight: "600", borderBottom: "1px solid #f1f5f9" }}>
                          {log.component_name}
                        </td>
                        <td style={{ padding: "12px 14px", fontSize: "0.875rem", fontWeight: "700", borderBottom: "1px solid #f1f5f9", color: isIssue ? "#dc2626" : "#16a34a" }}>
                          {isIssue ? `-${log.quantity}` : `+${log.quantity}`}
                        </td>
                        <td style={{ padding: "12px 14px", fontSize: "0.85rem", color: "#1e293b", fontWeight: "600", borderBottom: "1px solid #f1f5f9" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            {isReturn ? <UserCheck size={14} color="#16a34a" /> : <User size={14} color="#2563eb" />}
                            <span>{log.person_name}</span>
                          </div>
                        </td>
                        <td style={{ padding: "12px 14px", fontSize: "0.825rem", color: "#475569", borderBottom: "1px solid #f1f5f9", maxWidth: "280px" }}>
                          {log.justification || "-"}
                        </td>
                        <td style={{ padding: "12px 14px", fontSize: "0.825rem", color: "#64748b", borderBottom: "1px solid #f1f5f9" }}>
                          <span style={{ fontFamily: "monospace", fontSize: "0.85rem" }}>
                            {log.previous_quantity} &rarr; <strong>{log.new_quantity}</strong>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* MODAL 1: QUANTITY ADJUSTMENT (+ ADD/RETURN or - REDUCE/ISSUE) */}
      {adjustModal.isOpen && adjustModal.item && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100000,
            padding: "20px"
          }}
          onClick={() => setAdjustModal((prev) => ({ ...prev, isOpen: false }))}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "26px",
              width: "100%",
              maxWidth: "560px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              border: "1px solid #e2e8f0"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "10px",
                    backgroundColor: adjustModal.type === "reduce" ? "#fee2e2" : "#dcfce7",
                    color: adjustModal.type === "reduce" ? "#dc2626" : "#16a34a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  {adjustModal.type === "reduce" ? <ArrowDownCircle size={22} /> : <ArrowUpCircle size={22} />}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: "700", color: "#0f172a" }}>
                    {adjustModal.type === "reduce" ? "Issue Component (Give to Student)" : "Return Component (Add to Stock)"}
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.825rem", color: "#64748b" }}>
                    {adjustModal.type === "reduce"
                      ? "Write recipient name, justification, and register issue date"
                      : "Select from the list of students given this component"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAdjustModal((prev) => ({ ...prev, isOpen: false }))}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#94a3b8",
                  cursor: "pointer",
                  padding: "4px"
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Component Summary Card */}
            <div
              style={{
                padding: "12px 14px",
                backgroundColor: "#f8fafc",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <div>
                <div style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>
                  Selected Component
                </div>
                <div style={{ fontSize: "0.95rem", fontWeight: "700", color: "#0f172a", marginTop: "2px" }}>
                  {adjustModal.item.componentName}
                </div>
                <div style={{ fontSize: "0.775rem", color: "#64748b", marginTop: "2px" }}>
                  Room: {adjustModal.item.roomNumber} &bull; Cupboard: {adjustModal.item.cupboardNumber}
                </div>
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>
                  Current In Stock
                </div>
                <div
                  style={{
                    fontSize: "1.15rem",
                    fontWeight: "800",
                    color: adjustModal.item.quantity > 0 ? "#16a34a" : "#dc2626",
                    marginTop: "2px"
                  }}
                >
                  {adjustModal.item.quantity} units
                </div>
              </div>
            </div>

            {/* Datalist for registered students */}
            <datalist id="registered-students-datalist">
              {registeredStudents.map((s) => (
                <option key={s.id} value={`${s.name} (${s.vh_number})`} />
              ))}
            </datalist>

            {/* Form */}
            <form onSubmit={handleAdjustSubmit}>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "22px" }}>
                
                {/* FIELD 1: PERSON NAME (WRITE WHEN ISSUING, DROPDOWN OF ISSUED STUDENTS WHEN RETURNING) */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", fontWeight: "600", color: "#334155" }}>
                      {adjustModal.type === "reduce" ? (
                        <>
                          <User size={15} color="#2563eb" />
                          Issued To (Write Student Name / Recipient) *
                        </>
                      ) : (
                        <>
                          <UserCheck size={15} color="#16a34a" />
                          Returned By (Select Student Given This Component) *
                        </>
                      )}
                    </label>

                    {/* Return Mode Toggle (Dropdown vs Manual Input) */}
                    {adjustModal.type === "add" && borrowersList.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = returnNameMode === "dropdown" ? "manual" : "dropdown";
                          setReturnNameMode(next);
                          if (next === "manual") {
                            setAdjustModal((p) => ({ ...p, personName: "" }));
                          }
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#2563eb",
                          fontSize: "0.75rem",
                          fontWeight: "600",
                          cursor: "pointer",
                          textDecoration: "underline",
                          padding: 0
                        }}
                      >
                        {returnNameMode === "dropdown" ? "✏️ Type manually" : "📋 Select from issued list"}
                      </button>
                    )}
                  </div>

                  {/* CASE 1: ISSUING (TYPE / WRITE NAME) */}
                  {adjustModal.type === "reduce" ? (
                    <div>
                      <input
                        type="text"
                        list="registered-students-datalist"
                        value={adjustModal.personName}
                        onChange={(e) => setAdjustModal((prev) => ({ ...prev, personName: e.target.value }))}
                        placeholder="Write student name or VH Number (e.g. Rahul Sharma - VH13867)"
                        required
                        style={{
                          width: "100%",
                          padding: "10px 14px",
                          borderRadius: "10px",
                          border: "1px solid #cbd5e1",
                          fontSize: "0.925rem",
                          backgroundColor: "#f8fafc",
                          color: "#0f172a",
                          boxSizing: "border-box"
                        }}
                      />
                      <span style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "4px", display: "block" }}>
                        ✍️ Write the student's name directly, or choose from registered college students.
                      </span>
                    </div>
                  ) : (
                    /* CASE 2: RETURNING (DROPDOWN OF STUDENTS GIVEN THIS COMPONENT) */
                    returnNameMode === "dropdown" && borrowersList.length > 0 ? (
                      <div>
                        {borrowersLoading ? (
                          <div style={{ fontSize: "0.85rem", color: "#64748b", padding: "8px 0" }}>
                            Loading students given this component...
                          </div>
                        ) : (
                          <select
                            value={adjustModal.personName}
                            onChange={handleBorrowerSelect}
                            required
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              borderRadius: "10px",
                              border: "1.5px solid #86efac",
                              fontSize: "0.925rem",
                              backgroundColor: "#f0fdf4",
                              color: "#0f172a",
                              fontWeight: "600",
                              cursor: "pointer",
                              boxSizing: "border-box"
                            }}
                          >
                            <option value="">-- Select Student Returning This Component --</option>
                            
                            {/* Group 1: Students with pending returns */}
                            {borrowersList.filter((b) => b.pending_quantity > 0).length > 0 && (
                              <optgroup label="⚡ Students Currently Holding Unreturned Units">
                                {borrowersList
                                  .filter((b) => b.pending_quantity > 0)
                                  .map((b) => (
                                    <option key={b.person_name} value={b.person_name}>
                                      {b.person_name} &bull; [{b.pending_quantity} unit(s) pending &bull; Issued {b.last_issued_date}]
                                    </option>
                                  ))}
                              </optgroup>
                            )}

                            {/* Group 2: Students who had past issuances */}
                            {borrowersList.filter((b) => b.pending_quantity <= 0).length > 0 && (
                              <optgroup label="✓ Students With Fully Returned Units">
                                {borrowersList
                                  .filter((b) => b.pending_quantity <= 0)
                                  .map((b) => (
                                    <option key={b.person_name} value={b.person_name}>
                                      {b.person_name} &bull; [Completed return &bull; Issued {b.last_issued_date}]
                                    </option>
                                  ))}
                              </optgroup>
                            )}

                            <option value="__manual__">✏️ Other / Type Name Manually...</option>
                          </select>
                        )}

                        {/* Selected Borrower Details Card */}
                        {selectedBorrowerInfo && (
                          <div
                            style={{
                              marginTop: "8px",
                              padding: "10px 12px",
                              backgroundColor: "#f0fdf4",
                              borderRadius: "8px",
                              border: "1px solid #bbf7d0",
                              fontSize: "0.8rem",
                              color: "#166534"
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                              <span style={{ fontWeight: 700 }}>
                                👤 {selectedBorrowerInfo.person_name}
                              </span>
                              <span
                                style={{
                                  fontSize: "0.75rem",
                                  padding: "2px 6px",
                                  borderRadius: "4px",
                                  backgroundColor: selectedBorrowerInfo.pending_quantity > 0 ? "#fef3c7" : "#dcfce7",
                                  color: selectedBorrowerInfo.pending_quantity > 0 ? "#92400e" : "#166534",
                                  fontWeight: 700
                                }}
                              >
                                {selectedBorrowerInfo.pending_quantity > 0
                                  ? `${selectedBorrowerInfo.pending_quantity} unit(s) unreturned`
                                  : "All units returned"}
                              </span>
                            </div>
                            <div>
                              Issued: <strong>{selectedBorrowerInfo.total_issued}</strong> &bull; Returned so far: <strong>{selectedBorrowerInfo.total_returned}</strong> &bull; Last Date: <strong>{selectedBorrowerInfo.last_issued_date}</strong>
                            </div>
                            {selectedBorrowerInfo.last_justification && (
                              <div style={{ fontSize: "0.75rem", color: "#15803d", marginTop: "3px" }}>
                                <em>Purpose when given: "{selectedBorrowerInfo.last_justification}"</em>
                              </div>
                            )}
                          </div>
                        )}

                        <span style={{ fontSize: "0.75rem", color: "#166534", marginTop: "4px", display: "block" }}>
                          📋 Students listed above were previously issued this component.
                        </span>
                      </div>
                    ) : (
                      /* Manual / fallback text input */
                      <div>
                        {borrowersList.length === 0 && (
                          <div style={{ fontSize: "0.78rem", color: "#64748b", marginBottom: "6px" }}>
                            ℹ️ No student issue history found for this component. Type or choose from registered students:
                          </div>
                        )}
                        <input
                          type="text"
                          list="registered-students-datalist"
                          value={adjustModal.personName}
                          onChange={(e) => setAdjustModal((prev) => ({ ...prev, personName: e.target.value }))}
                          placeholder="Type student name or VH Number returning the component..."
                          required
                          style={{
                            width: "100%",
                            padding: "10px 14px",
                            borderRadius: "10px",
                            border: "1px solid #cbd5e1",
                            fontSize: "0.925rem",
                            backgroundColor: "#f8fafc",
                            color: "#0f172a",
                            boxSizing: "border-box"
                          }}
                        />
                      </div>
                    )
                  )}
                </div>

                {/* FIELD 2: QUANTITY */}
                <div>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                    <Hash size={15} color={adjustModal.type === "reduce" ? "#dc2626" : "#16a34a"} />
                    {adjustModal.type === "reduce" ? "Quantity to Reduce / Issue *" : "Quantity to Add / Return *"}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={adjustModal.type === "reduce" ? adjustModal.item.quantity : 9999}
                    value={adjustModal.quantity}
                    onChange={(e) => setAdjustModal((prev) => ({ ...prev, quantity: e.target.value }))}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.925rem",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      boxSizing: "border-box"
                    }}
                  />
                  {adjustModal.type === "reduce" && (
                    <span style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "4px", display: "block" }}>
                      Max available in stock: {adjustModal.item.quantity} units
                    </span>
                  )}
                </div>

                {/* FIELD 3: JUSTIFICATION / REMARKS */}
                <div>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                    <FileText size={15} color="#d97706" />
                    {adjustModal.type === "reduce" ? "Justification / Purpose of Issue *" : "Return Remarks / Component Condition"}
                  </label>
                  <input
                    type="text"
                    value={adjustModal.justification}
                    onChange={(e) => setAdjustModal((prev) => ({ ...prev, justification: e.target.value }))}
                    placeholder={
                      adjustModal.type === "reduce"
                        ? "e.g. Autonomous Drone Navigation Project / Lab Session"
                        : "e.g. Returned in working condition / Returned Component"
                    }
                    required={adjustModal.type === "reduce"}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.925rem",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                {/* FIELD 4: TRANSACTION DATE */}
                <div>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                    <Calendar size={15} color="#2563eb" />
                    {adjustModal.type === "reduce" ? "Date of Issue *" : "Date of Return *"}
                  </label>
                  <input
                    type="date"
                    value={adjustModal.date}
                    onChange={(e) => setAdjustModal((prev) => ({ ...prev, date: e.target.value }))}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.925rem",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      boxSizing: "border-box"
                    }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => setAdjustModal((prev) => ({ ...prev, isOpen: false }))}
                  style={{
                    padding: "9px 18px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#f8fafc",
                    color: "#475569",
                    fontWeight: "600",
                    fontSize: "0.875rem",
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjustModal.submitting}
                  style={{
                    padding: "9px 20px",
                    borderRadius: "8px",
                    border: "none",
                    background:
                      adjustModal.type === "reduce"
                        ? "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)"
                        : "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                    color: "#ffffff",
                    fontWeight: "600",
                    fontSize: "0.875rem",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow:
                      adjustModal.type === "reduce"
                        ? "0 2px 8px rgba(220, 38, 38, 0.3)"
                        : "0 2px 8px rgba(22, 163, 74, 0.3)"
                  }}
                >
                  {adjustModal.type === "reduce" ? <Minus size={16} /> : <Plus size={16} />}
                  {adjustModal.submitting
                    ? "Updating..."
                    : adjustModal.type === "reduce"
                    ? "Confirm Issue (Reduce Qty)"
                    : "Confirm Return (Add Qty)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: SINGLE COMPONENT ISSUE & RETURN HISTORY */}
      {historyModal.isOpen && historyModal.item && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100000,
            padding: "20px"
          }}
          onClick={() => setHistoryModal((prev) => ({ ...prev, isOpen: false }))}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "26px",
              width: "100%",
              maxWidth: "680px",
              maxHeight: "85vh",
              overflowY: "auto",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              border: "1px solid #e2e8f0"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "10px",
                    backgroundColor: "#e0f2fe",
                    color: "#0369a1",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <History size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: "700", color: "#0f172a" }}>
                    Component Movement History
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.825rem", color: "#64748b" }}>
                    {historyModal.item.componentName} (Currently: {historyModal.item.quantity} in stock)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHistoryModal((prev) => ({ ...prev, isOpen: false }))}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#94a3b8",
                  cursor: "pointer",
                  padding: "4px"
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            {historyModal.loading ? (
              <div style={{ textAlign: "center", padding: "36px", color: "#64748b" }}>
                Loading history records...
              </div>
            ) : historyModal.logs.length === 0 ? (
              <div style={{ textAlign: "center", padding: "36px", color: "#94a3b8" }}>
                <History size={36} style={{ opacity: 0.5, marginBottom: "8px" }} />
                <p style={{ margin: 0 }}>No movements or issue/return records recorded yet for this component.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {historyModal.logs.map((log) => {
                  const isIssue = log.action_type === "ISSUE";
                  const isReturn = log.action_type === "RETURN";
                  return (
                    <div
                      key={log.id}
                      style={{
                        padding: "12px 16px",
                        borderRadius: "10px",
                        border: "1px solid #e2e8f0",
                        backgroundColor: "#f8fafc",
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: "12px"
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                          {isIssue ? (
                            <span style={{ padding: "2px 8px", borderRadius: "5px", backgroundColor: "#fee2e2", color: "#dc2626", fontSize: "0.75rem", fontWeight: "700" }}>
                              ISSUE (-{log.quantity})
                            </span>
                          ) : isReturn ? (
                            <span style={{ padding: "2px 8px", borderRadius: "5px", backgroundColor: "#dcfce7", color: "#166534", fontSize: "0.75rem", fontWeight: "700" }}>
                              RETURNED (+{log.quantity})
                            </span>
                          ) : (
                            <span style={{ padding: "2px 8px", borderRadius: "5px", backgroundColor: "#e0f2fe", color: "#0369a1", fontSize: "0.75rem", fontWeight: "700" }}>
                              INITIAL ({log.quantity})
                            </span>
                          )}

                          <span style={{ fontSize: "0.8rem", color: "#64748b" }}>
                            {log.transaction_date ? new Date(log.transaction_date).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric"
                            }) : ""}
                          </span>
                        </div>

                        <div style={{ fontSize: "0.875rem", fontWeight: "600", color: "#0f172a" }}>
                          {isReturn ? "Returned Component By: " : "Issued To: "}
                          <span style={{ color: "#2563eb" }}>{log.person_name}</span>
                        </div>

                        {log.justification && (
                          <div style={{ fontSize: "0.825rem", color: "#475569", marginTop: "4px" }}>
                            <strong>Justification / Note:</strong> {log.justification}
                          </div>
                        )}
                      </div>

                      <div style={{ textAlign: "right", flexShrink: 0, fontSize: "0.8rem", color: "#64748b" }}>
                        <div>Stock Change</div>
                        <div style={{ fontWeight: "700", color: "#0f172a", fontFamily: "monospace" }}>
                          {log.previous_quantity} &rarr; {log.new_quantity}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 3: EDIT COMPONENT MODAL */}
      {editingItem && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100000,
            padding: "20px"
          }}
          onClick={() => setEditingItem(null)}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "28px",
              width: "100%",
              maxWidth: "520px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              border: "1px solid #e2e8f0"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "10px",
                    backgroundColor: "#e0f2fe",
                    color: "#0284c7",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <Pencil size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: "700", color: "#0f172a" }}>
                    Edit Component
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.825rem", color: "#64748b" }}>
                    Update the component details, room, cupboard, and base quantity.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#94a3b8",
                  cursor: "pointer",
                  padding: "4px"
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleUpdate}>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "24px" }}>
                <div>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                    <Package size={15} color="#2563eb" />
                    Component Name *
                  </label>
                  <input
                    type="text"
                    name="componentName"
                    value={editFormData.componentName}
                    onChange={handleEditInputChange}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.925rem",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                    <DoorOpen size={15} color="#059669" />
                    Room Number *
                  </label>
                  <input
                    type="text"
                    name="roomNumber"
                    value={editFormData.roomNumber}
                    onChange={handleEditInputChange}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.925rem",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                    <Archive size={15} color="#d97706" />
                    Cupboard Number *
                  </label>
                  <input
                    type="text"
                    name="cupboardNumber"
                    value={editFormData.cupboardNumber}
                    onChange={handleEditInputChange}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.925rem",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      boxSizing: "border-box"
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                    <Hash size={15} color="#7c3aed" />
                    Quantity (Units) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    name="quantity"
                    value={editFormData.quantity}
                    onChange={handleEditInputChange}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.925rem",
                      backgroundColor: "#f8fafc",
                      color: "#0f172a",
                      boxSizing: "border-box"
                    }}
                  />
                </div>
              </div>

              {/* Modal Buttons */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  style={{
                    padding: "9px 18px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#f8fafc",
                    color: "#475569",
                    fontWeight: "600",
                    fontSize: "0.875rem",
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  style={{
                    padding: "9px 20px",
                    borderRadius: "8px",
                    border: "none",
                    background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
                    color: "#ffffff",
                    fontWeight: "600",
                    fontSize: "0.875rem",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: "0 2px 8px rgba(2, 132, 199, 0.3)"
                  }}
                >
                  <Save size={16} />
                  {updating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
