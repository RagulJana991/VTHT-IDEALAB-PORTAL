import React, { useState, useEffect } from "react";
import {
    Eye, Check, X, AlertTriangle, Users, Clock, Calendar as CalIcon,
    ArrowRight, MapPin, Search, Filter, RefreshCw, MoreVertical, Trash, CheckCircle, Beaker, FileText, ExternalLink
} from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Table from "../../components/ui/Table";
import Modal from "../../components/ui/Modal";
import API_BASE_URL from "../../config/api";

const AdminLabAccess = () => {
    // State management
    const [requests, setRequests] = useState([]);
    const [selectedRequests, setSelectedRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(new Date());
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");
    const [availableLabs, setAvailableLabs] = useState([]);

    // Modal states
    const [viewModal, setViewModal] = useState({ open: false, data: null });
    const [approveModal, setApproveModal] = useState({ open: false, data: null });
    const [rejectModal, setRejectModal] = useState({ open: false, data: null });
    const [showStatusModal, setShowStatusModal] = useState(false);

    // Conflict detection simulation
    const [conflicts, setConflicts] = useState([]);


    useEffect(() => {
        const fetchData = async (isInitial = false) => {
            if (isInitial) setLoading(true);
            try {
                const response = await fetch(`${API_BASE_URL}/api/lab/list.php?role=admin`);
                const result = await response.json();
                if (result.status === "success") {
                    setRequests(result.data);
                }

                // Fetch labs from master
                const labResp = await fetch(`${API_BASE_URL}/api/lab/available_labs.php`);
                const labResult = await labResp.json();
                if (labResult.status === "success" && labResult.data && labResult.data.length > 0) {
                    setAvailableLabs(labResult.data);
                }
                setLastUpdated(new Date());
            } catch (error) {
                console.error("Fetch Error:", error);
            } finally {
                if (isInitial) setLoading(false);
            }
        };

        fetchData(true);
        const interval = setInterval(() => fetchData(false), 30000);
        return () => clearInterval(interval);
    }, []);

    const toggleRequestSelection = (id) => {
        if (selectedRequests.includes(id)) {
            setSelectedRequests(selectedRequests.filter(rid => rid !== id));
        } else {
            setSelectedRequests([...selectedRequests, id]);
        }
    };

    const handleApprove = async (id) => {
        const req = requests.find(r => r.id === id);
        try {
            const response = await fetch(`${API_BASE_URL}/api/lab/check_conflicts.php?lab_type=${encodeURIComponent(req.lab_type)}&start_time=${req.start_time}&end_time=${req.end_time}&student_id=${req.student_id}&team_size=${req.team_size}`);
            const result = await response.json();
            if (result.status === "success") {
                setConflicts(result.conflicts);
            }
        } catch (error) {
            console.error("Conflict Check Error:", error);
        } finally {
            setApproveModal({ open: true, data: req });
        }
    };

    const finalizeApproval = async () => {
        const lab_room = document.querySelector('input[placeholder="e.g. Room 102, Design Centre"]').value;
        const supervisor = document.querySelector('input[placeholder="e.g. Mr. Parthiban"]').value;
        const admin_remarks = document.querySelector('textarea[placeholder="Any specific instructions for students..."]').value;

        if (!admin_remarks.trim()) {
            alert("Approval Remarks are required.");
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/lab/decision.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    request_id: approveModal.data.id,
                    status: 'Approved',
                    lab_room: lab_room,
                    supervisor: supervisor,
                    admin_remarks: admin_remarks
                })
            });
            const result = await response.json();
            if (result.status === "success") {
                setRequests(requests.map(r => r.id === approveModal.data.id ? { ...r, status: 'Approved' } : r));
                setApproveModal({ open: false, data: null });
            }
        } catch (error) {
            console.error("Approval Error:", error);
        }
    };

    const finalizeRejection = async () => {
        try {
            const response = await fetch(`${API_BASE_URL} /api/lab / decision.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    request_id: rejectModal.data.id,
                    status: 'Rejected',
                    admin_remarks: document.querySelector('textarea[placeholder="Explain why the request was declined..."]').value
                })
            });
            const result = await response.json();
            if (result.status === "success") {
                setRequests(requests.map(r => r.id === rejectModal.data.id ? { ...r, status: 'Rejected' } : r));
                setRejectModal({ open: false, data: null });
            }
        } catch (error) {
            console.error("Rejection Error:", error);
        }
    };

    const getStatStyle = (current, total = 30) => {
        const ratio = current / total;
        if (current === 0) return { bg: "#f8fafc", text: "#64748b", border: "#e2e8f0" };
        if (ratio <= 0.4) return { bg: "#eff6ff", text: "#1e40af", border: "#dbeafe" };
        if (ratio <= 0.8) return { bg: "#fffbeb", text: "#b45309", border: "#fef3c7" };
        return { bg: "#f0fdf4", text: "#15803d", border: "#dcfce7" };
    };

    if (loading) {
        return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: "16px", color: "#6b7280" }}>
                <RefreshCw size={32} style={{ animation: "spin 1s linear infinite" }} />
                <span style={{ fontSize: "15px", fontWeight: "500" }}>Loading Lab Access Requests...</span>
                <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    return (
        <div className="admin-lab-ui-refactor-page">
            {/* TOP HEADER CARD */}
            <div className="admin-ui-card header-compact">
                <div className="header-row">
                    <div className="header-text-container">
                        <h1 className="header-title-text">Lab Access Management</h1>
                        <p className="header-subtitle-text">Review and allocate resources for IDEA Lab faculty access requests.</p>
                        <button 
                            className="check-status-mobile-btn"
                            onClick={() => setShowStatusModal(true)}
                        >
                            Check Lab Status
                        </button>
                    </div>
                    <div className="stats-row">
                        {availableLabs.map((lab, idx) => {
                            const styles = getStatStyle(lab.used, lab.total);
                            return (
                                <React.Fragment key={lab.name}>
                                    <div className="stat-pill-item">
                                        <span className="stat-pill-label">{lab.name.toUpperCase()}</span>
                                        <span
                                            className="stat-pill-count"
                                            style={{
                                                backgroundColor: styles.bg,
                                                color: styles.text,
                                                borderColor: styles.border,
                                                borderWidth: "1px",
                                                borderStyle: "solid"
                                            }}
                                        >
                                            {lab.used} / {lab.total}
                                        </span>
                                    </div>
                                    {idx < availableLabs.length - 1 && <div className="vertical-divider"></div>}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* FILTER BAR CARD */}
            <div className="admin-ui-card filter-card-row">
                <div className="filter-inner-flex">
                    <select
                        className="ui-filter-select"
                        onChange={e => setSearchTerm(e.target.value === "Select Lab" ? "" : e.target.value)}
                    >
                        <option>Select Lab</option>
                        {availableLabs.map(lab => (
                            <option key={lab.name} value={lab.name}>{lab.name}</option>
                        ))}
                    </select>
                    <select
                        className="ui-filter-select"
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                    </select>
                    <div className="search-wrapper-refactor">
                        <Search size={16} className="search-icon-refactor" />
                        <input
                            type="text"
                            placeholder="Search By VH No/Name"
                            className="ui-filter-input search-field-refactor"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="refresh-status-text">
                        <div className="green-refresh-dot"></div>
                        Auto Refresh: Active ({lastUpdated.toLocaleTimeString()})
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="content-container-refactor">
                {requests.length === 0 ? (
                    <div className="admin-ui-card empty-panel-refactor">
                        <div className="icon-circle-lg">
                            <CalIcon size={48} />
                        </div>
                        <h3 className="empty-state-title">No Lab Requests Found</h3>
                        <p className="empty-state-subtitle">Try changing filters or check back later.</p>
                        <Button variant="secondary" onClick={() => { setSearchTerm(""); setFilterStatus("All"); }}>Reset All Filters</Button>
                    </div>
                ) : (
                    <Card padding="0">
                        <div className="table-responsive">
                            <table className="modern-admin-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: "40px" }}>
                                            <input
                                                type="checkbox"
                                                onChange={(e) => setSelectedRequests(e.target.checked ? requests.map(r => r.id) : [])}
                                                checked={selectedRequests.length === requests.length && requests.length > 0}
                                            />
                                        </th>
                                        <th>Student & VH #</th>
                                        <th>Project & Lab</th>
                                        <th>Date & Time</th>
                                        <th>Team</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.filter(r => {
                                        const statusMatch = filterStatus === "All" || r.status === filterStatus;
                                        const searchMatch = r.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            r.vh_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            r.lab_type?.toLowerCase().includes(searchTerm.toLowerCase());

                                        // Hide Approved/Rejected unless searching or explicitly filtering
                                        const isProcessed = r.status !== 'Pending';
                                        const visibilityMatch = searchTerm.trim() !== "" || filterStatus !== "All" || !isProcessed;

                                        return statusMatch && searchMatch && visibilityMatch;
                                    }).map((req) => (
                                        <tr key={req.id} className={selectedRequests.includes(req.id) ? 'selected' : ''}>
                                            <td data-label="Select">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRequests.includes(req.id)}
                                                    onChange={() => toggleRequestSelection(req.id)}
                                                />
                                            </td>
                                            <td data-label="Student & VH #">
                                                <div className="student-info">
                                                    <span className="primary-text">{req.student_name}</span>
                                                    <span className="secondary-text">{req.vh_number}</span>
                                                </div>
                                            </td>
                                            <td data-label="Project & Lab">
                                                <div className="project-info">
                                                    <span className="primary-text">{req.project_name}</span>
                                                    <span className="secondary-text badge-tag">{req.lab_type}</span>
                                                </div>
                                            </td>
                                            <td data-label="Date & Time">
                                                <div className="time-info">
                                                    <span>{new Date(req.start_time).toLocaleDateString()}</span>
                                                    <span className="time-sub">{new Date(req.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(req.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </td>
                                            <td data-label="Team"><div className="team-badge"><Users size={12} /> {req.team_size}</div></td>
                                            <td data-label="Status"><Badge label={req.status} type={req.status === 'Approved' ? 'success' : req.status === 'Pending' ? 'warning' : 'danger'} /></td>
                                            <td className="actions-cell" data-label="Actions">
                                                <button className="action-btn-ui" onClick={() => setViewModal({ open: true, data: req })} title="View Details"><Eye size={18} /></button>
                                                <button
                                                    className="action-btn-ui check-clr"
                                                    disabled={req.status !== 'Pending'}
                                                    onClick={() => handleApprove(req.id)}
                                                    title="Approve Request"
                                                >
                                                    <Check size={18} />
                                                </button>
                                                <button
                                                    className="action-btn-ui x-clr"
                                                    disabled={req.status !== 'Pending'}
                                                    onClick={() => setRejectModal({ open: true, data: req })}
                                                    title="Reject Request"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
            </div>

            {/* View Modal */}
            {viewModal.open && viewModal.data && (
                <Modal onClose={() => setViewModal({ open: false, data: null })} title="Request Detailed View">
                    <div className="modal-content-details">
                        <section className="modal-section-main">
                            <h4>Student Information</h4>
                            <div className="grid-2">
                                <div><strong>Name:</strong> {viewModal.data.student_name}</div>
                                <div><strong>VH Number:</strong> {viewModal.data.vh_number}</div>
                                <div><strong>Project:</strong> {viewModal.data.project_name}</div>
                                <div><strong>Dept:</strong> {Array.isArray(viewModal.data.departments) ? viewModal.data.departments.join(", ") : viewModal.data.departments}</div>
                            </div>
                        </section>

                        <section className="modal-section-main">
                            <h4>Schedule & Team</h4>
                            <div className="grid-2">
                                <div><strong>Lab Path:</strong> {viewModal.data.lab_type}</div>
                                <div><strong>Start:</strong> {new Date(viewModal.data.start_time).toLocaleString()}</div>
                                <div><strong>End:</strong> {new Date(viewModal.data.end_time).toLocaleString()}</div>
                                <div><strong>Team Count:</strong> {viewModal.data.team_size}</div>
                                <div className="grid-full" style={{ gridColumn: "span 2", marginTop: "10px" }}>
                                    <strong>Team Members:</strong> {Array.isArray(viewModal.data.team_members) ? viewModal.data.team_members.join(", ") : viewModal.data.team_members}
                                </div>
                                <div className="grid-full" style={{ gridColumn: "span 2", marginTop: "10px" }}>
                                    <strong>Purpose of Visit:</strong>
                                    <p style={{ marginTop: "4px", fontSize: "13px", color: "#94a3b8", lineHeight: "1.5" }}>{viewModal.data.purpose}</p>
                                </div>
                            </div>
                        </section>

                        {viewModal.data.supporting_doc && (
                            <section className="modal-section-main">
                                <h4>Attachments</h4>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                                    <FileText size={20} color="#2563eb" />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: "13px", fontWeight: "600", color: "#1e293b" }}>Supporting Document</div>
                                        <div style={{ fontSize: "11px", color: "#64748b" }}>PDF format</div>
                                    </div>
                                    <a
                                        href={`${API_BASE_URL}/${viewModal.data.supporting_doc}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#2563eb", fontWeight: "700", textDecoration: "none" }}
                                    >
                                        View Doc <ExternalLink size={14} />
                                    </a>
                                </div>
                            </section>
                        )}
                    </div>
                </Modal>
            )}

            {/* Approve Modal */}
            {
                approveModal.open && (
                    <Modal onClose={() => setApproveModal({ open: false, data: null })} title="Approve Lab Access">
                        {approveModal.data && (
                            <div className="modal-form">
                                {conflicts.length > 0 && (
                                    <div className="conflict-box">
                                        <h5 className="warning-title"><AlertTriangle size={16} /> Attention Required</h5>
                                        <ul>{conflicts.map((c, i) => <li key={i}>{c}</li>)}</ul>
                                    </div>
                                )}
                                <div className="form-group-admin">
                                    <label>Assigned Lab Room</label>
                                    <input type="text" placeholder="e.g. Room 102, Design Centre" defaultValue={approveModal.data.lab_room} />
                                </div>
                                <div className="form-group-admin">
                                    <label>Assigned Supervisor</label>
                                    <input type="text" placeholder="e.g. Mr. Parthiban" defaultValue={approveModal.data.supervisor} />
                                </div>
                                <div className="form-group-admin">
                                    <label>Approval Remarks *</label>
                                    <textarea placeholder="Any specific instructions for students..."></textarea>
                                </div>
                                <div className="modal-actions">
                                    <Button variant="secondary" onClick={() => setApproveModal({ open: false, data: null })}>Cancel</Button>
                                    <Button variant="success" onClick={finalizeApproval}>Confirm Approval</Button>
                                </div>
                            </div>
                        )}
                    </Modal>
                )
            }

            {/* Reject Modal */}
            {
                rejectModal.open && (
                    <Modal onClose={() => setRejectModal({ open: false, data: null })} title="Reject Access Request">
                        {rejectModal.data && (
                            <div className="modal-form">
                                <div className="banner-alert danger">Are you sure you want to reject this request? This action cannot be undone.</div>
                                <div className="form-group-admin">
                                    <label>Rejection Reason *</label>
                                    <textarea placeholder="Explain why the request was declined..."></textarea>
                                </div>
                                <div className="modal-actions">
                                    <Button variant="secondary" onClick={() => setRejectModal({ open: false, data: null })}>Back</Button>
                                    <Button variant="danger" onClick={finalizeRejection}>Reject Request</Button>
                                </div>
                            </div>
                        )}
                    </Modal>
                )
            }

            {/* Lab Status Modal (Mobile Only) */}
            {showStatusModal && (
                <Modal onClose={() => setShowStatusModal(false)} title="Lab Availability Status">
                    <div className="lab-status-modal-list">
                        {availableLabs.map((lab) => {
                            const styles = getStatStyle(lab.used, lab.total);
                            return (
                                <div key={lab.name} className="lab-status-modal-item">
                                    <span className="lab-status-modal-name">{lab.name.toUpperCase()}</span>
                                    <span
                                        className="stat-pill-count"
                                        style={{
                                            backgroundColor: styles.bg,
                                            color: styles.text,
                                            borderColor: styles.border,
                                            borderWidth: "1px",
                                            borderStyle: "solid"
                                        }}
                                    >
                                        {lab.used} / {lab.total}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </Modal>
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
                .admin-lab-ui-refactor-page { 
                    padding: 0; 
                    background: transparent; 
                    min-height: auto; 
                }
                .admin-ui-card {
                    background: #ffffff;
                    border-radius: 12px;
                    padding: 24px;
                    margin-bottom: 24px;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                    border: 1px solid #e2e8f0;
                }
                .header-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .header-title-text { 
                    font-size: 24px; 
                    font-weight: 800; 
                    color: #0f172a; 
                    margin: 0; 
                }
                .header-subtitle-text { 
                    font-size: 14px; 
                    color: #64748b; 
                    margin-top: 4px; 
                }
                
                .check-status-mobile-btn {
                    display: none;
                    padding: 8px 16px;
                    background: #2563eb;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-size: 13px;
                    font-weight: 700;
                    cursor: pointer;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
                    transition: all 0.2s;
                }
                .check-status-mobile-btn:active {
                    transform: scale(0.98);
                }

                .stats-row {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    flex-wrap: wrap;
                }
                .stat-pill-item {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    gap: 6px;
                    min-width: 85px;
                }
                .stat-pill-label {
                    font-size: 8px;
                    font-weight: 800;
                    color: #475569;
                    letter-spacing: 0.02em;
                    line-height: 1.3;
                    max-width: 100px;
                }
                .stat-pill-count {
                    font-size: 12px;
                    font-weight: 800;
                    padding: 3px 12px;
                    border-radius: 20px;
                    transition: all 0.2s;
                    font-family: 'Inter', sans-serif;
                }
                .vertical-divider {
                    width: 1px;
                    height: 48px;
                    background: #e2e8f0;
                    margin: 0 4px;
                }
                .header-compact {
                    padding: 24px;
                    padding-bottom: 24px;
                }

                /* Modal List Styles */
                .lab-status-modal-list {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    padding: 8px 4px;
                }
                .lab-status-modal-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 16px;
                    background: #f8fafc;
                    border-radius: 12px;
                    border: 1px solid #f1f5f9;
                }
                .lab-status-modal-name {
                    font-size: 11px;
                    font-weight: 800;
                    color: #475569;
                    max-width: 70%;
                    line-height: 1.4;
                    letter-spacing: 0.02em;
                }

                .filter-card-row {
                    padding: 16px 24px;
                }
                .filter-inner-flex {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    flex-wrap: nowrap;
                }
                .ui-filter-select, .ui-filter-input {
                    padding: 10px 14px;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: 500;
                    background: #f8fafc;
                    outline: none;
                    transition: all 0.2s;
                    height: 42px;
                    box-sizing: border-box;
                }
                .ui-filter-select:focus, .ui-filter-input:focus {
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.05);
                }
                .search-wrapper-refactor {
                    position: relative;
                    flex: 1;
                }
                .search-icon-refactor {
                    position: absolute;
                    left: 14px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #94a3b8;
                }
                .search-field-refactor {
                    width: 100%;
                    padding-left: 40px;
                }
                .refresh-status-text {
                    margin-left: auto;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 11px;
                    font-weight: 700;
                    color: #94a3b8;
                    text-transform: uppercase;
                    letter-spacing: 0.025em;
                }

                @media (max-width: 768px) {
                    .header-row {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 16px;
                    }
                    .check-status-mobile-btn {
                        display: inline-flex;
                        margin-top: 12px;
                    }
                    .stats-row {
                        display: none;
                    }
                    .header-compact {
                        padding: 24px;
                    }
                    
                    .filter-inner-flex {
                        flex-wrap: wrap;
                        gap: 12px;
                    }
                    .ui-filter-select {
                        flex: 1;
                        min-width: calc(50% - 6px);
                    }
                    .search-wrapper-refactor {
                        flex: none;
                        width: 100%;
                        order: 3;
                    }
                    .refresh-status-text {
                        margin-left: 0;
                        width: 100%;
                        order: 4;
                        justify-content: flex-start;
                    }
                }
                .green-refresh-dot {
                    width: 8px;
                    height: 8px;
                    background: #22c55e;
                    border-radius: 50%;
                    box-shadow: 0 0 8px rgba(34,197,94,0.6);
                    animation: pulse-green 2s infinite;
                }
                @keyframes pulse-green {
                    0% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.2); opacity: 0.7; }
                    100% { transform: scale(1); opacity: 1; }
                }

                .empty-panel-refactor {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 80px 40px;
                    text-align: center;
                }
                .icon-circle-lg {
                    width: 80px;
                    height: 80px;
                    background: #f8fafc;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 24px;
                    color: #cbd5e1;
                }
                .empty-state-title {
                    font-size: 20px;
                    font-weight: 700;
                    color: #0f172a;
                    margin: 0 0 8px 0;
                }
                .empty-state-subtitle {
                    font-size: 14px;
                    color: #64748b;
                    margin: 0 0 32px 0;
                    max-width: 320px;
                }

                .modern-admin-table { width: 100%; border-collapse: collapse; background: #fff; }
                .modern-admin-table th { background: #f8fafc; padding: 12px 16px; text-align: left; font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e2e8f0; }
                .modern-admin-table td { padding: 16px; border-bottom: 1px solid #f1f5f9; transition: background 0.15s; }
                .modern-admin-table tr:hover:not(.selected) td { background: #fbfcfd; }
                .modern-admin-table tr.selected td { background: #eff6ff; }

                @media (max-width: 768px) {
                    .content-container-refactor {
                        padding: 0 !important;
                    }
                    /* Override Card component's inline styles on mobile */
                    .content-container-refactor > div {
                        padding: 0 !important;
                        background-color: transparent !important;
                        border: none !important;
                        box-shadow: none !important;
                        margin-bottom: 0 !important;
                    }
                    .table-responsive {
                        border: none;
                        background: transparent;
                        padding: 8px 12px 24px 12px;
                        overflow: visible;
                        box-sizing: border-box;
                    }
                    .modern-admin-table, 
                    .modern-admin-table thead, 
                    .modern-admin-table tbody, 
                    .modern-admin-table th, 
                    .modern-admin-table td, 
                    .modern-admin-table tr { 
                        display: block; 
                        width: 100%;
                    }
                    .modern-admin-table thead {
                        display: none;
                    }
                    .modern-admin-table tr {
                        background: #ffffff;
                        border: 1px solid #e2e8f0;
                        border-radius: 12px;
                        padding: 24px;
                        margin: 0 0 16px 0;
                        position: relative;
                        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                        box-sizing: border-box;
                        width: 100%;
                    }
                    .modern-admin-table tr.selected {
                        border-color: #3b82f6;
                        background: #eff6ff88;
                    }
                    .modern-admin-table td {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 12px 0;
                        border: none;
                        border-bottom: 1px solid #f8fafc;
                    }
                    .modern-admin-table td:last-child {
                        border-bottom: none;
                        margin-top: 16px;
                        padding-top: 24px;
                        border-top: 1px solid #f1f5f9;
                        justify-content: center;
                    }
                    .modern-admin-table td::before {
                        content: attr(data-label);
                        font-size: 10px;
                        font-weight: 700;
                        color: #94a3b8;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                    }
                    .modern-admin-table td[data-label="Select"] {
                        position: absolute;
                        top: 20px;
                        right: 20px;
                        width: auto;
                        border: none;
                        padding: 0;
                        z-index: 10;
                    }
                    .modern-admin-table td[data-label="Select"]::before {
                        display: none;
                    }
                    
                    .student-info {  margin-top: 32px; }
                    .student-info, .project-info, .time-info {
                        align-items: flex-end;
                        text-align: right;
                    }
                    .actions-cell {
                        justify-content: center !important;
                        gap: 16px;
                    }
                }

                .student-info, .project-info, .time-info { display: flex; flex-direction: column; gap: 2px; }
                .primary-text { font-size: 13px; font-weight: 700; color: #1e293b; }
                .secondary-text { font-size: 11px; color: #64748b; font-weight: 500; }
                .badge-tag { display: inline-block; padding: 2px 8px; background: #f1f5f9; border-radius: 6px; width: fit-content; margin-top: 4px; }
                .time-sub { font-size: 11px; font-weight: 600; color: #94a3b8; }
                .team-badge { display: flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 700; color: #475569; background: #f1f5f9; padding: 4px 10px; border-radius: 20px; width: fit-content; }

                .actions-cell { display: flex; gap: 8px; }
                .action-btn-ui { width: 34px; height: 34px; border-radius: 8px; border: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; background: #fff; color: #64748b; }
                .action-btn-ui:hover { border-color: #3b82f6; color: #3b82f6; background: #eff6ff; }
                .action-btn-ui.check-clr:hover { border-color: #22c55e; color: #22c55e; background: #f0fdf4; }
                .action-btn-ui.x-clr:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
                .action-btn-ui:disabled { opacity: 0.3; cursor: not-allowed; background: #f8fafc; pointer-events: none; }

                .modal-content-details { padding: 10px 0; }
                .modal-section-main { margin-bottom: 20px; }
                .modal-section-main h4 { font-size: 12px; font-weight: 700; color: #1e40af; background: #eff6ff; padding: 8px 12px; border-radius: 8px; margin: 0 0 12px 0; }
                .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 12px; }
                
                .conflict-box { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 12px; padding: 14px; margin-bottom: 20px; }
                .warning-title { display: flex; align-items: center; gap: 8px; color: #9a3412; font-weight: 700; margin: 0 0 10px 0; font-size: 14px; }
                .conflict-box ul { margin: 0; padding-left: 20px; font-size: 13px; color: #c2410c; display: flex; flex-direction: column; gap: 4px; }

                .form-group-admin { margin-bottom: 16px; }
                .form-group-admin label { display: block; font-size: 13px; font-weight: 600; color: #94a3b8; margin-bottom: 6px; }
                .form-group-admin input, .form-group-admin textarea { width: 100%; padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 14px; outline: none; transition: all 0.2s; box-sizing: border-box; }
                .modal-actions { display: flex; gap: 12px; margin-top: 24px; padding-top: 20px; border-top: 1px solid #f1f5f9; }
                .modal-actions button { flex: 1; }

                .banner-alert { padding: 12px 16px; border-radius: 10px; font-size: 13px; font-weight: 600; margin-bottom: 15px; }
                .banner-alert.danger { background: #fef2f2; color: #991b1b; border: 1px solid #fee2e2; }
            ` }} />
        </div >
    );
};

export default AdminLabAccess;