import React, { useState, useEffect } from "react";
import {
    Eye, Check, X, Users, Calendar as CalIcon,
    Search, Filter, RefreshCw, CheckCircle, FileText, ExternalLink, Code, Globe, AlertCircle, User, MessageSquare, Mail, FolderCheck, ClipboardCheck
} from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import API_BASE_URL from "../../config/api";

const AdminProjectReview = () => {
    const [submissions, setSubmissions] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");
    const [lastUpdated, setLastUpdated] = useState(new Date());
    const [loading, setLoading] = useState(true);

    const isReviewSaved = (key, reviewRemarksJsonString) => {
        if (!reviewRemarksJsonString) return false;
        try {
            const parsed = JSON.parse(reviewRemarksJsonString);
            const item = parsed[key];
            return typeof item === 'string' && item.trim() !== "";
        } catch (e) {
            return false;
        }
    };

    const [studentModal, setStudentModal] = useState({ open: false, data: null, teamDetails: [], loadingTeam: false });
    const [projectModal, setProjectModal] = useState({ open: false, data: null });
    const [approveModal, setApproveModal] = useState({ open: false, data: null });
    const [rejectModal, setRejectModal] = useState({ open: false, data: null });

    const [remarksModal, setRemarksModal] = useState({ open: false, data: null });
    const [selectedReviewKey, setSelectedReviewKey] = useState("Review 1");
    const [remarksText, setRemarksText] = useState("");
    const [savingRemarks, setSavingRemarks] = useState(false);

    const [confirmCompleteId, setConfirmCompleteId] = useState(null);
    const [completionModal, setCompletionModal] = useState({
        open: false,
        data: null,
        step: 'confirm', // 'confirm', 'otp', 'success'
        otpCode: '',
        error: '',
        loading: false
    });

    // Completed projects archive drawer states
    const [completedSidebarOpen, setCompletedSidebarOpen] = useState(false);
    const [completedProjects, setCompletedProjects] = useState([]);
    const [completedLoading, setCompletedLoading] = useState(false);
    const [expandedCompletedId, setExpandedCompletedId] = useState(null); // id of expanded completed project card
    
    // Three popup modals for completed project info
    const [completedPopup, setCompletedPopup] = useState({
        open: false,
        type: '', // 'team', 'pdf', 'reviews'
        data: null,
        teamDetails: [],
        loadingTeam: false
    });

    const fetchCompletedProjects = async () => {
        setCompletedLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/project_api.php?action=completed_list`);
            const result = await response.json();
            if (result.status === "success") {
                setCompletedProjects(result.data);
            }
        } catch (error) {
            console.error("Fetch Completed Projects Error:", error);
        } finally {
            setCompletedLoading(false);
        }
    };

    const handleToggleCompletedSidebar = (isOpen) => {
        setCompletedSidebarOpen(isOpen);
        if (isOpen) {
            fetchCompletedProjects();
        }
    };

    const openCompletedPopup = async (type, proj) => {
        setCompletedPopup({
            open: true,
            type: type,
            data: proj,
            teamDetails: [],
            loadingTeam: type === 'team'
        });

        if (type === 'team') {
            let teamList = [];
            let members = [];
            if (proj.team_members) {
                try {
                    members = typeof proj.team_members === 'string' ? JSON.parse(proj.team_members) : proj.team_members;
                } catch (e) {
                    console.error("Failed to parse completed team members:", e);
                }
            }

            if (Array.isArray(members) && members.length > 0) {
                const promises = members.map(async (member) => {
                    let vh = '';
                    if (typeof member === 'string') {
                        vh = member;
                    } else if (member && typeof member === 'object') {
                        vh = member.vh || member.vh_number || '';
                    }

                    if (!vh) return null;

                    try {
                        const res = await fetch(`${API_BASE_URL}/lab/fetch_student_details.php?vh_number=${encodeURIComponent(vh)}`);
                        const result = await res.json();
                        if (result.status === "success") {
                            return {
                                student_name: result.data.name,
                                vh_number: vh,
                                dept_name: result.data.department,
                                academic_year: result.data.academicYear || "N/A",
                                email: result.data.email || "N/A",
                                mobile: result.data.mobile_number || "N/A"
                            };
                        }
                    } catch (e) {
                        console.error("Error fetching completed team details for " + vh, e);
                    }
                    return {
                        student_name: "Unknown / Error",
                        vh_number: vh,
                        dept_name: "N/A",
                        academic_year: "N/A",
                        email: "N/A",
                        mobile: "N/A"
                    };
                });
                const resolved = await Promise.all(promises);
                teamList = resolved.filter(Boolean);
            }

            setCompletedPopup(prev => ({
                ...prev,
                teamDetails: teamList,
                loadingTeam: false
            }));
        }
    };

    const fetchData = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/project_api.php?action=list&role=admin`);
            const result = await response.json();
            if (result.status === "success") {
                setSubmissions(result.data);
            }
            setLastUpdated(new Date());
        } catch (error) {
            console.error("Fetch Error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    const finalizeDirectDecision = async (status, remarks, data, assigned_project_id = '', assigned_lab = '', assigned_room = '') => {
        if (!remarks.trim()) {
            alert("Feedback remarks are required.");
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/project_api.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'decision',
                    request_id: data.id,
                    status: status,
                    admin_remarks: remarks,
                    assigned_project_id: assigned_project_id,
                    assigned_lab: assigned_lab,
                    assigned_room: assigned_room
                })
            });
            const result = await response.json();
            if (result.status === "success") {
                alert(`Project has been ${status.toLowerCase()} and notification email sent!`);
                const actualProjId = result.assigned_project_id || assigned_project_id;
                setSubmissions(submissions.map(s => s.id === data.id ? {
                    ...s,
                    status: status,
                    admin_remarks: remarks,
                    assigned_project_id: actualProjId,
                    assigned_lab: assigned_lab,
                    assigned_room: assigned_room
                } : s));
                setStudentModal({ open: false, data: null });
                setProjectModal({ open: false, data: null });
                setApproveModal({ open: false, data: null });
                setRejectModal({ open: false, data: null });
            } else {
                alert("Error: " + result.message);
            }
        } catch (error) {
            console.error("Decision Error:", error);
        }
    };

    const handleApproveResubmission = async (sub) => {
        if (!window.confirm(`Are you sure you want to approve the resubmitted project report for: "${sub.project_title}"? This will send an email notification to the student.`)) {
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/project_api.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'decision',
                    request_id: sub.id,
                    status: 'Approved',
                    admin_remarks: 'Resubmitted project report approved.',
                    assigned_project_id: sub.assigned_project_id || '',
                    assigned_lab: sub.assigned_lab || '',
                    assigned_room: sub.assigned_room || '',
                    is_resubmit_approval: true
                })
            });
            const result = await response.json();
            if (result.status === "success") {
                alert("Resubmission approved successfully!");
                setSubmissions(submissions.map(s => s.id === sub.id ? {
                    ...s,
                    status: 'Approved'
                } : s));
            } else {
                alert("Error: " + result.message);
            }
        } catch (error) {
            console.error("Resubmit Approval Error:", error);
        }
    };

    const finalizeApproval = async () => {
        const admin_remarks = document.querySelector('textarea[placeholder="Any specific instructions or feedback for the student..."]')?.value || "";
        await finalizeDirectDecision('Approved', admin_remarks, approveModal.data, "", "", "");
    };

    const finalizeRejection = async () => {
        const admin_remarks = document.querySelector('textarea[placeholder="Explain why the project submission is rejected..."]').value;
        await finalizeDirectDecision('Rejected', admin_remarks, rejectModal.data, "", "", "");
    };

    const handleReviewKeyChange = (key, data) => {
        setSelectedReviewKey(key);
        let val = "";
        if (data.review_remarks) {
            try {
                const parsed = JSON.parse(data.review_remarks);
                val = parsed[key + "_draft"] !== undefined ? parsed[key + "_draft"] : (parsed[key] || "");
            } catch (e) {
                val = "";
            }
        }
        setRemarksText(val);
    };

    const saveRemarks = async (data, shouldSave) => {
        setSavingRemarks(true);
        try {
            const response = await fetch(`${API_BASE_URL}/project_api.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: 'save_review_remarks',
                    project_id: data.id,
                    review_key: selectedReviewKey,
                    remarks: remarksText,
                    saved: shouldSave
                })
            });
            const result = await response.json();
            if (result.status === "success") {
                const remarksJsonString = JSON.stringify(result.review_remarks);
                setSubmissions(submissions.map(s => s.id === data.id ? { ...s, review_remarks: remarksJsonString } : s));
                setRemarksModal(prev => ({
                    ...prev,
                    data: { ...prev.data, review_remarks: remarksJsonString }
                }));
                alert(shouldSave ? "Remarks saved successfully!" : "Remarks unsaved successfully!");
            } else {
                alert("Error saving remarks: " + result.message);
            }
        } catch (error) {
            console.error("Save remarks error:", error);
        } finally {
            setSavingRemarks(false);
        }
    };

    const completeProject = async (data) => {
        // Obsoleted by OTP flow
    };

    const handleMarkCompletedClick = (sub) => {
        if (confirmCompleteId === sub.id) {
            setConfirmCompleteId(null);
            setCompletionModal({
                open: true,
                data: sub,
                step: 'confirm',
                otpCode: '',
                error: '',
                loading: false
            });
        } else {
            setConfirmCompleteId(sub.id);
            setTimeout(() => {
                setConfirmCompleteId(prev => prev === sub.id ? null : prev);
            }, 5000);
        }
    };

    const sendCompletionOTP = async () => {
        const adminEmail = localStorage.getItem('aicte_admin_email');
        if (!adminEmail) {
            setCompletionModal(prev => ({ ...prev, error: "Admin email not found in session. Please log in again." }));
            return;
        }

        setCompletionModal(prev => ({ ...prev, loading: true, error: '' }));
        try {
            const response = await fetch(`${API_BASE_URL}/project_api.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'send_otp',
                    project_id: completionModal.data.id,
                    admin_email: adminEmail
                })
            });
            const result = await response.json();
            if (result.status === 'success') {
                setCompletionModal(prev => ({ ...prev, step: 'otp', loading: false }));
            } else {
                setCompletionModal(prev => ({ ...prev, error: result.message || "Failed to send OTP", loading: false }));
            }
        } catch (err) {
            console.error("Send OTP error:", err);
            setCompletionModal(prev => ({ ...prev, error: "Connection error. Please try again.", loading: false }));
        }
    };

    const verifyOTPAndComplete = async () => {
        if (!completionModal.otpCode || completionModal.otpCode.trim().length !== 6) {
            setCompletionModal(prev => ({ ...prev, error: "Please enter a valid 6-digit OTP code." }));
            return;
        }

        setCompletionModal(prev => ({ ...prev, loading: true, error: '' }));
        try {
            const response = await fetch(`${API_BASE_URL}/project_api.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'complete_project',
                    project_id: completionModal.data.id,
                    otp: completionModal.otpCode
                })
            });
            const result = await response.json();
            if (result.status === 'success') {
                setCompletionModal(prev => ({ ...prev, step: 'success', loading: false }));
                setSubmissions(submissions.map(s => s.id === completionModal.data.id ? { ...s, status: 'Completed' } : s));
            } else {
                setCompletionModal(prev => ({ ...prev, error: result.message || "Failed to complete project", loading: false }));
            }
        } catch (err) {
            console.error("Complete project error:", err);
            setCompletionModal(prev => ({ ...prev, error: "Connection error. Please try again.", loading: false }));
        }
    };

    const openStudentModal = async (sub) => {
        setStudentModal({ open: true, data: sub, teamDetails: [], loadingTeam: true });

        let teamList = [];
        if (sub.team_members) {
            try {
                const members = typeof sub.team_members === 'string' ? JSON.parse(sub.team_members) : sub.team_members;
                if (Array.isArray(members) && members.length > 0) {
                    const promises = members.map(async (member) => {
                        // Support both plain VH string and object { vh: '...', name: '...' }
                        let vh = '';
                        if (typeof member === 'string') {
                            vh = member;
                        } else if (member && typeof member === 'object') {
                            vh = member.vh || member.vh_number || '';
                        }
                        if (!vh) return null;

                        try {
                            const res = await fetch(`${API_BASE_URL}/lab/fetch_student_details.php?vh_number=${encodeURIComponent(vh)}`);
                            const result = await res.json();
                            if (result.status === "success") {
                                return {
                                    student_name: result.data.name,
                                    vh_number: vh,
                                    dept_name: result.data.department,
                                    academic_year: result.data.academicYear || "N/A",
                                    email: result.data.email || "N/A",
                                    mobile: result.data.mobile_number || "N/A"
                                };
                            }
                        } catch (e) {
                            console.error("Error fetching details for " + vh, e);
                        }
                        return {
                            student_name: "Unknown / Error",
                            vh_number: vh,
                            dept_name: "N/A",
                            academic_year: "N/A",
                            email: "N/A",
                            mobile: "N/A"
                        };
                    });
                    teamList = (await Promise.all(promises)).filter(Boolean);
                }
            } catch (e) {
                console.error("Failed to parse team members:", e);
            }
        }

        setStudentModal(prev => ({
            ...prev,
            teamDetails: teamList,
            loadingTeam: false
        }));
    };

    const filteredSubmissions = submissions.filter(s => {
        const statusMatch = filterStatus === "All" || s.status === filterStatus;
        if (!searchTerm.trim()) return statusMatch;

        const searchTerms = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
        const searchMatch = searchTerms.every(term => {
            return (s.student_name?.toLowerCase() || "").includes(term) ||
                (s.vh_number?.toLowerCase() || "").includes(term) ||
                (s.project_title?.toLowerCase() || "").includes(term) ||
                (s.domain?.toLowerCase() || "").includes(term) ||
                (s.assigned_project_id?.toLowerCase() || "").includes(term) ||
                (s.assigned_lab?.toLowerCase() || "").includes(term);
        });
        return statusMatch && searchMatch;
    });

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>Loading project submissions...</div>;
    }

    return (
        <div className="admin-lab-ui-refactor-page">
            {/* Header section */}
            <div className="admin-ui-card header-compact">
                <div className="header-row">
                    <div className="header-text-container">
                        <h1 className="header-title-text">Project Review Workspace</h1>
                        <p className="header-subtitle-text">Evaluate and approve innovative student project portfolios and source code reference links.</p>
                    </div>
                </div>
            </div>

            {/* Filter row */}
            <div className="admin-ui-card filter-card-row">
                <div className="filter-inner-flex">
                    <select
                        className="ui-filter-select"
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Resubmitted">Resubmitted</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                    </select>

                    <div className="search-wrapper-refactor">
                        <Search size={16} className="search-icon-refactor" />
                        <input
                            type="text"
                            placeholder="Search by student, project title, domain..."
                            className="ui-filter-input search-field-refactor"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button 
                        className="archive-toggle-btn"
                        onClick={() => handleToggleCompletedSidebar(true)}
                        style={{
                            background: 'linear-gradient(45deg, #f09433, #dc2743, #bc1888)',
                            color: '#ffffff',
                            border: 'none',
                            padding: '10px 18px',
                            borderRadius: '8px',
                            fontWeight: '700',
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            boxShadow: '0 4px 12px rgba(220, 39, 67, 0.2)',
                            height: '42px',
                            boxSizing: 'border-box'
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.transform = 'translateY(-1px)';
                            e.currentTarget.style.boxShadow = '0 6px 16px rgba(220, 39, 67, 0.4)';
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(220, 39, 67, 0.2)';
                        }}
                    >
                        <FolderCheck size={16} /> Completed Archives
                    </button>
                    <div className="refresh-status-text">
                        <div className="green-refresh-dot"></div>
                        Auto Refreshing ({lastUpdated.toLocaleTimeString()})
                    </div>
                </div>
            </div>

            {/* Table / List Grid */}
            <div className="content-container-refactor">
                {filteredSubmissions.length === 0 ? (
                    <div className="admin-ui-card empty-panel-refactor">
                        <div className="icon-circle-lg">
                            <AlertCircle size={48} />
                        </div>
                        <h3 className="empty-state-title">No Submissions Found</h3>
                        <p className="empty-state-subtitle">Adjust your search parameters or select a different filter status.</p>
                        <Button variant="secondary" onClick={() => { setSearchTerm(""); setFilterStatus("All"); }}>Reset Filter</Button>
                    </div>
                ) : (
                    <Card padding="0">
                        <div className="table-responsive">
                            <table className="modern-admin-table">
                                <thead>
                                    <tr>
                                        <th>Student & VH #</th>
                                        <th>Project ID</th>
                                        <th>Date Submitted</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredSubmissions.map((sub) => (
                                        <tr key={sub.id}>
                                            <td data-label="Student & VH #">
                                                <div className="student-info">
                                                    <span className="primary-text">{sub.student_name}</span>
                                                    <span className="secondary-text">{sub.vh_number}</span>
                                                </div>
                                            </td>
                                            <td data-label="Project ID">
                                                <span className="primary-text" style={{ fontStyle: !sub.assigned_project_id ? 'italic' : 'normal', color: !sub.assigned_project_id ? '#94a3b8' : 'inherit' }}>
                                                    {sub.assigned_project_id || "Pending Assignment"}
                                                </span>
                                            </td>
                                            <td data-label="Date Submitted">
                                                <div className="time-info">
                                                    <span>{new Date(sub.created_at).toLocaleDateString()}</span>
                                                    <span className="time-sub">{new Date(sub.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </td>
                                            <td data-label="Status">
                                                <Badge label={sub.status} type={sub.status === 'Approved' ? 'success' : sub.status === 'Pending' ? 'warning' : (sub.status === 'Completed' || sub.status === 'Resubmitted') ? 'info' : 'danger'} />
                                            </td>
                                            <td className="actions-cell" data-label="Actions">
                                                <button className="action-btn-ui" onClick={() => openStudentModal(sub)} title="Student Details"><User size={18} /></button>
                                                <button className="action-btn-ui" onClick={() => setProjectModal({ open: true, data: sub })} title="Project Details"><FileText size={18} /></button>
                                                {sub.status === 'Resubmitted' && (
                                                    <button
                                                        className="action-btn-ui"
                                                        onClick={() => handleApproveResubmission(sub)}
                                                        title="Approve Resubmission"
                                                        style={{ color: '#10B981', border: '1px solid rgba(16, 185, 129, 0.2)', background: 'rgba(16, 185, 129, 0.05)' }}
                                                    >
                                                        <Check size={18} />
                                                    </button>
                                                )}
                                                <button
                                                    className="action-btn-ui info-clr"
                                                    disabled={sub.status === 'Pending' || sub.status === 'Rejected'}
                                                    onClick={() => {
                                                        setRemarksModal({ open: true, data: sub });
                                                        setSelectedReviewKey("Review 1");
                                                        let current = "";
                                                        if (sub.review_remarks) {
                                                            try {
                                                                const parsed = JSON.parse(sub.review_remarks);
                                                                current = parsed["Review 1_draft"] !== undefined ? parsed["Review 1_draft"] : (parsed["Review 1"] || "");
                                                            } catch (e) {
                                                                current = "";
                                                            }
                                                        }
                                                        setRemarksText(current);
                                                    }}
                                                    title="Review Remarks & Completion"
                                                >
                                                    <MessageSquare size={18} />
                                                </button>
                                                {sub.status !== 'Completed' && (
                                                    <button
                                                        className={`action-btn-ui ${confirmCompleteId === sub.id ? 'pulsing-confirm-btn' : ''}`}
                                                        disabled={sub.status === 'Pending' || sub.status === 'Rejected'}
                                                        onClick={() => handleMarkCompletedClick(sub)}
                                                        title={confirmCompleteId === sub.id ? "Click again to confirm completion" : "Mark Project Completed"}
                                                        style={confirmCompleteId === sub.id ? {
                                                            borderColor: '#F59E0B',
                                                            color: '#F59E0B',
                                                            background: 'rgba(245, 158, 11, 0.05)'
                                                        } : {}}
                                                    >
                                                        <CheckCircle size={18} />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
            </div>

            {/* View Details Modal */}
            {/* Student Details Modal */}
            {studentModal.open && studentModal.data && (
                <Modal onClose={() => setStudentModal({ open: false, data: null, teamDetails: [], loadingTeam: false })} title="Student Personal Portfolio Details" className="ppt-modal-container">
                    <div style={{ padding: '8px' }}>
                        {studentModal.loadingTeam && (
                            <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                                <div className="loader-dot" style={{ display: 'inline-block', marginRight: '8px' }} /> Loading collaborator team member profiles...
                            </div>
                        )}
                        <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left', minWidth: '600px' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                                        <th style={{ padding: '14px 16px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Student Name</th>
                                        <th style={{ padding: '14px 16px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>VHNumber</th>
                                        <th style={{ padding: '14px 16px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Department</th>
                                        <th style={{ padding: '14px 16px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Year</th>
                                        <th style={{ padding: '14px 16px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Email ID</th>
                                        <th style={{ padding: '14px 16px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Mobile Number</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Lead Innovator Row */}
                                    <tr style={{ borderBottom: '1px solid #f1f5f9', background: 'rgba(59, 130, 246, 0.02)' }}>
                                        <td style={{ padding: '16px', color: '#0f172a', fontWeight: '600' }}>{studentModal.data.student_name} <span style={{ fontSize: '10px', color: '#3b82f6', background: 'rgba(59, 130, 246, 0.1)', padding: '2px 6px', borderRadius: '4px', marginLeft: '6px', display: 'inline-block' }}>Lead</span></td>
                                        <td style={{ padding: '16px', color: '#334155' }}>{studentModal.data.vh_number}</td>
                                        <td style={{ padding: '16px', color: '#334155' }}>{studentModal.data.dept_name}</td>
                                        <td style={{ padding: '16px', color: '#334155' }}>{studentModal.data.academic_year}</td>
                                        <td style={{ padding: '16px', color: '#334155' }}>{studentModal.data.email}</td>
                                        <td style={{ padding: '16px', color: '#334155' }}>{studentModal.data.mobile}</td>
                                    </tr>
                                    {/* Collaborators Rows */}
                                    {!studentModal.loadingTeam && studentModal.teamDetails.map((member, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '16px', color: '#0f172a', fontWeight: '600' }}>{member.student_name}</td>
                                            <td style={{ padding: '16px', color: '#334155' }}>{member.vh_number}</td>
                                            <td style={{ padding: '16px', color: '#334155' }}>{member.dept_name}</td>
                                            <td style={{ padding: '16px', color: '#334155' }}>{member.academic_year}</td>
                                            <td style={{ padding: '16px', color: '#334155' }}>{member.email}</td>
                                            <td style={{ padding: '16px', color: '#334155' }}>{member.mobile}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {studentModal.data.has_faculty == 1 && (
                            <div style={{ marginTop: '16px', padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', color: '#64748b' }}>
                                <strong>Faculty Mentor:</strong> <span style={{ color: '#0f172a', fontWeight: '600' }}>{studentModal.data.faculty_name}</span>
                            </div>
                        )}
                        {/* Removed Close Details button since clicking outside closes the modal */}
                    </div>
                </Modal>
            )}

            {/* Project Details Modal */}
            {projectModal.open && projectModal.data && (
                <Modal onClose={() => setProjectModal({ open: false, data: null })} title="Submitted Project Document Portfolio" className="ppt-modal-container">
                    <div className="ppt-slide-card" style={{ padding: '24px' }}>
                        <div className="ppt-slide-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Project Header Info */}
                            <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px', marginBottom: '4px' }}>
                                <h4 style={{ margin: '0 0 4px 0', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Project Title</h4>
                                <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', fontWeight: '700', color: '#FFFFFF' }}>
                                    {projectModal.data.project_title}
                                </h3>
                                <span style={{ fontSize: '12px', color: '#64748b' }}>Domain: <strong>{projectModal.data.domain || 'General'}</strong></span>
                            </div>

                            {/* Project Objective */}
                            {projectModal.data.project_objective && (
                                <div style={{ background: '#f8fafc', padding: '14px 16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                    <h4 style={{ margin: '0 0 6px 0', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Project Objective</h4>
                                    <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                                        {projectModal.data.project_objective}
                                    </p>
                                </div>
                            )}

                            {/* Project Outcomes */}
                            {projectModal.data.project_outcomes && (
                                <div style={{ background: '#f8fafc', padding: '14px 16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                    <h4 style={{ margin: '0 0 6px 0', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Project Outcomes</h4>
                                    <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                                        {projectModal.data.project_outcomes}
                                    </p>
                                </div>
                            )}

                            {/* Project Applications */}
                            {projectModal.data.project_applications && (
                                <div style={{ background: '#f8fafc', padding: '14px 16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                    <h4 style={{ margin: '0 0 6px 0', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Project Applications</h4>
                                    <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                                        {projectModal.data.project_applications}
                                    </p>
                                </div>
                            )}

                            {/* Project Description */}
                            {projectModal.data.description && (
                                <div style={{ background: '#f8fafc', padding: '14px 16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                    <h4 style={{ margin: '0 0 6px 0', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Project Description</h4>
                                    <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                                        {projectModal.data.description}
                                    </p>
                                </div>
                            )}

                            {projectModal.data.supporting_doc && (
                                <div className="ppt-doc-card" style={{ background: 'rgba(59, 130, 246, 0.03)', border: '1px solid rgba(59, 130, 246, 0.1)', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', margin: '4px 0 0 0' }}>
                                    <FileText size={24} color="#3b82f6" />
                                    <div className="ppt-doc-info">
                                        <span className="doc-lbl" style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase' }}>Project Proposal / Report</span>
                                        <a href={`${API_BASE_URL}/${projectModal.data.supporting_doc}`} target="_blank" rel="noreferrer" className="doc-lnk" style={{ fontSize: '14px', color: '#3b82f6', fontWeight: '600', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                            View Report Document <ExternalLink size={12} />
                                        </a>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {projectModal.data.status === 'Pending' && (
                        <section className="modal-section-main" style={{ borderTop: '2px solid rgba(255,255,255,0.08)', paddingTop: '20px', marginTop: '20px' }}>
                            <h4 style={{ color: '#60A5FA', margin: '0 0 16px 0', fontWeight: '700' }}>Administrator Decision & Feedback</h4>

                            <div className="form-group-admin" style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                                    Leader Message / Remarks *
                                </label>
                                <textarea
                                    id="directReviewRemarks"
                                    placeholder="Write approval remarks or rejection feedback for the leader..."
                                    style={{ width: '100%', minHeight: '100px', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none', transition: 'all 0.2s', resize: 'vertical' }}
                                ></textarea>
                            </div>
                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                <Button variant="success" onClick={() => {
                                    const remarks = document.getElementById("directReviewRemarks")?.value || "";
                                    finalizeDirectDecision('Approved', remarks, projectModal.data, "", "", "");
                                }}>Approve & Email Leader</Button>
                                <Button variant="danger" onClick={() => {
                                    const remarks = document.getElementById("directReviewRemarks")?.value || "";
                                    finalizeDirectDecision('Rejected', remarks, projectModal.data, "", "", "");
                                }}>Reject & Email Leader</Button>
                                <Button variant="secondary" onClick={() => setProjectModal({ open: false, data: null })}>Cancel</Button>
                            </div>
                        </section>
                    )}

                    {/* Removed Close Portfolio button since clicking outside closes the modal */}
                </Modal>
            )}

            {/* Approve Modal */}
            {approveModal.open && (
                <Modal onClose={() => setApproveModal({ open: false, data: null })} title="Approve Project Submission">
                    {approveModal.data && (
                        <div className="modal-form">
                            <div className="banner-alert success" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
                                Confirm approval of project: <strong>{approveModal.data.project_title}</strong>
                            </div>
                            <div className="form-group-admin">
                                <label>Review Feedback / Remarks *</label>
                                <textarea placeholder="Any specific instructions or feedback for the student..."></textarea>
                            </div>
                            <div className="modal-actions">
                                <Button variant="secondary" onClick={() => setApproveModal({ open: false, data: null })}>Cancel</Button>
                                <Button variant="success" onClick={finalizeApproval}>Confirm Approval</Button>
                            </div>
                        </div>
                    )}
                </Modal>
            )}

            {/* Reject Modal */}
            {rejectModal.open && (
                <Modal onClose={() => setRejectModal({ open: false, data: null })} title="Reject Project Submission">
                    {rejectModal.data && (
                        <div className="modal-form">
                            <div className="banner-alert danger" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
                                Are you sure you want to reject this project submission?
                            </div>
                            <div className="form-group-admin">
                                <label>Rejection Reason *</label>
                                <textarea placeholder="Explain why the project submission is rejected..."></textarea>
                            </div>
                            <div className="modal-actions">
                                <Button variant="secondary" onClick={() => setRejectModal({ open: false, data: null })}>Cancel</Button>
                                <Button variant="danger" onClick={finalizeRejection}>Reject Submission</Button>
                            </div>
                        </div>
                    )}
                </Modal>
            )}

            {/* Remarks Modal */}
            {remarksModal.open && remarksModal.data && (
                <Modal onClose={() => setRemarksModal({ open: false, data: null })} title="Project Progress Reviews & Remarks" className="ppt-modal-container">
                    <div style={{ padding: '4px' }}>
                        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
                            <h3 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>{remarksModal.data.project_title}</h3>
                            <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#64748b', flexWrap: 'wrap' }}>
                                <span>Leader: <strong>{remarksModal.data.student_name}</strong></span>
                                <span>ID: <strong>{remarksModal.data.assigned_project_id || 'N/A'}</strong></span>
                                <span>Status: <strong>{remarksModal.data.status}</strong></span>
                            </div>
                        </div>

                        {/* Review Session Tabs */}
                        <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e2e8f0', paddingBottom: '1px', marginBottom: '20px', overflowX: 'auto' }}>
                            {["Review 1", "Review 2", "Review 3", "Review 4", "Review 5"].map((key) => {
                                const isActive = selectedReviewKey === key;
                                const isSaved = isReviewSaved(key, remarksModal.data.review_remarks);
                                return (
                                    <button
                                        key={key}
                                        onClick={() => handleReviewKeyChange(key, remarksModal.data)}
                                        style={{
                                            padding: '8px 16px',
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            color: isSaved ? '#10B981' : (isActive ? '#3b82f6' : '#64748b'),
                                            border: 'none',
                                            background: 'none',
                                            borderBottom: isActive ? (isSaved ? '3px solid #10B981' : '3px solid #3b82f6') : '3px solid transparent',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s',
                                            outline: 'none',
                                            marginBottom: '-2px'
                                        }}
                                    >
                                        {key}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="form-group-admin" style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                                Remarks for {selectedReviewKey} *
                            </label>
                            <textarea
                                value={remarksText}
                                onChange={(e) => setRemarksText(e.target.value)}
                                disabled={remarksModal.data.status === 'Completed'}
                                placeholder={`Enter evaluation notes, milestones achieved, or action items for ${selectedReviewKey}...`}
                                style={{ width: '100%', minHeight: '120px', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px', outline: 'none', resize: 'vertical' }}
                            ></textarea>
                            {remarksModal.data.status === 'Completed' && (
                                <p style={{ fontSize: '12px', color: '#e11d48', marginTop: '6px', fontWeight: '600' }}>This project has been completed. Remarks are locked and read-only.</p>
                            )}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #f1f5f9' }}>
                            {remarksModal.data.status !== 'Completed' && (
                                (() => {
                                    const isSaved = isReviewSaved(selectedReviewKey, remarksModal.data.review_remarks);
                                    return (
                                        <Button
                                            variant={isSaved ? "danger" : "success"}
                                            onClick={() => saveRemarks(remarksModal.data, !isSaved)}
                                            disabled={savingRemarks}
                                        >
                                            {savingRemarks ? "Processing..." : (isSaved ? "Unsave" : "Save Remarks")}
                                        </Button>
                                    );
                                })()
                            )}
                        </div>
                    </div>
                </Modal>
            )}

            {/* Completion Verification Modal */}
            {completionModal.open && completionModal.data && (
                <Modal 
                    onClose={() => setCompletionModal({ open: false, data: null, step: 'confirm', otpCode: '', error: '', loading: false })} 
                    title="Complete Project Portfolio"
                    hideDefaultClose={true}
                    className="completion-otp-modal"
                >
                    <div style={{ padding: '8px 0 0 0' }}>
                        {completionModal.step === 'confirm' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div className="instagram-warning-banner">
                                    <AlertCircle size={20} />
                                    <div>
                                        <strong>Important Action:</strong> Marking this project as completed archives all files and commits student records to the master registry permanently.
                                    </div>
                                </div>
                                
                                <div className="project-summary-box">
                                    <div className="title-lbl">Project Submission</div>
                                    <div className="title-val">"{completionModal.data.project_title}"</div>
                                    <div className="meta-row">
                                        <div className="meta-item">Leader: <strong>{completionModal.data.student_name}</strong></div>
                                        <div className="meta-item">ID: <strong>{completionModal.data.assigned_project_id || 'N/A'}</strong></div>
                                    </div>
                                </div>

                                <p style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.7)', margin: 0, textAlign: 'center', lineHeight: '1.5' }}>
                                    A secure 6-digit OTP will be dispatched to your admin email address to verify this completion.
                                </p>

                                <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                                    <button 
                                        className="cancel-ghost-btn" 
                                        style={{ flex: 1 }} 
                                        onClick={() => setCompletionModal({ open: false, data: null, step: 'confirm', otpCode: '', error: '', loading: false })}
                                    >
                                        No, Cancel
                                    </button>
                                    <button 
                                        className="instagram-gradient-btn" 
                                        style={{ flex: 1 }} 
                                        onClick={sendCompletionOTP}
                                        disabled={completionModal.loading}
                                    >
                                        {completionModal.loading ? "Sending..." : "Yes, Send OTP"}
                                    </button>
                                </div>
                                
                                {completionModal.error && (
                                    <div className="shake-error" style={{ color: '#F87171', fontSize: '13px', textAlign: 'center', fontWeight: '600', marginTop: '4px' }}>
                                        {completionModal.error}
                                    </div>
                                )}
                            </div>
                        )}

                        {completionModal.step === 'otp' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
                                <div className="floating-mail-container">
                                    <div className="floating-mail-glow"></div>
                                    <div className="floating-mail-icon">
                                        <Mail size={32} />
                                    </div>
                                </div>

                                <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', margin: 0, textAlign: 'center', lineHeight: '1.6', maxWidth: '340px' }}>
                                    We sent a 6-digit confirmation key to your registered administrator email. Please verify:
                                </p>
                                
                                <div className="otp-box-modern">
                                    <input 
                                        type="text" 
                                        maxLength={6}
                                        className="otp-input-premium"
                                        placeholder="000000"
                                        value={completionModal.otpCode}
                                        onChange={(e) => {
                                            const val = e.target.value.replace(/\D/g, '');
                                            setCompletionModal(prev => ({ ...prev, otpCode: val }));
                                        }}
                                    />
                                </div>

                                {completionModal.error && (
                                    <div className="shake-error" style={{ color: '#F87171', fontSize: '13px', fontWeight: '600', textAlign: 'center' }}>
                                        {completionModal.error}
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '8px' }}>
                                    <button 
                                        className="cancel-ghost-btn" 
                                        style={{ flex: 1 }} 
                                        onClick={() => setCompletionModal({ open: false, data: null, step: 'confirm', otpCode: '', error: '', loading: false })}
                                    >
                                        Exit
                                    </button>
                                    <button 
                                        className="instagram-gradient-btn" 
                                        style={{ flex: 1.5 }} 
                                        onClick={verifyOTPAndComplete}
                                        disabled={completionModal.loading}
                                    >
                                        {completionModal.loading ? "Verifying..." : "Verify & Complete"}
                                    </button>
                                </div>
                            </div>
                        )}

                        {completionModal.step === 'success' && (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '12px 0 0 0', position: 'relative' }}>
                                <div className="sparkles-container">
                                    <div className="sparkle sp-1"></div>
                                    <div className="sparkle sp-2"></div>
                                    <div className="sparkle sp-3"></div>
                                    <div className="sparkle sp-4"></div>
                                    <div className="sparkle sp-5"></div>
                                    <div className="sparkle sp-6"></div>
                                </div>

                                <div className="success-icon-instagram">
                                    <Check size={44} />
                                </div>
                                
                                <h3 style={{ fontSize: '22px', fontWeight: '800', margin: '0 0 10px 0', background: 'linear-gradient(45deg, #fca5a5, #f472b6, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                    Completion Verified!
                                </h3>
                                
                                <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.75)', margin: '0 0 24px 0', lineHeight: '1.6', maxWidth: '340px' }}>
                                    The project details, team records, grades, and resources have been successfully archived to the Master Table.
                                </p>
                                
                                <button 
                                    className="instagram-gradient-btn" 
                                    style={{ width: '100%' }}
                                    onClick={() => setCompletionModal({ open: false, data: null, step: 'confirm', otpCode: '', error: '', loading: false })}
                                >
                                    Done
                                </button>
                            </div>
                        )}
                    </div>
                </Modal>
            )}

            {/* Sliding Completed Projects Sidebar Drawer */}
            <div className={`completed-drawer-overlay ${completedSidebarOpen ? 'open' : ''}`} onClick={() => handleToggleCompletedSidebar(false)}></div>
            <div className={`completed-drawer ${completedSidebarOpen ? 'open' : ''}`}>
                <div className="completed-drawer-header">
                    <div className="completed-drawer-title">
                        <FolderCheck size={20} style={{ color: '#E1306C' }} />
                        <span>Completed Archives</span>
                    </div>
                    <button className="completed-drawer-close" onClick={() => handleToggleCompletedSidebar(false)}>
                        <X size={20} />
                    </button>
                </div>
                
                <div className="completed-drawer-content">
                    {completedLoading ? (
                        <div style={{ textAlign: 'center', padding: '40px 0', color: '#94a3b8' }}>
                            <div className="loader-dot" style={{ display: 'inline-block', marginRight: '8px' }} /> Loading archives...
                        </div>
                    ) : completedProjects.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
                            No completed projects found in registry.
                        </div>
                    ) : (
                        completedProjects.map((proj) => {
                            const isExpanded = expandedCompletedId === proj.assigned_project_id;
                            return (
                                <div 
                                    key={proj.assigned_project_id} 
                                    className={`completed-proj-item ${isExpanded ? 'active' : ''}`}
                                    onClick={() => setExpandedCompletedId(isExpanded ? null : proj.assigned_project_id)}
                                >
                                    <div className="proj-title">{proj.project_title}</div>
                                    <div className="proj-meta">
                                        <span>Leader: <strong>{proj.student_name}</strong></span>
                                        <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.06)', padding: '2px 6px', borderRadius: '4px' }}>
                                            {proj.domain || 'General'}
                                        </span>
                                    </div>
                                    
                                    {isExpanded && (
                                        <div className="completed-proj-expanded" onClick={(e) => e.stopPropagation()}>
                                            <div className="project-id-reveal">
                                                <span>Project ID</span>
                                                <strong>{proj.assigned_project_id}</strong>
                                            </div>
                                            
                                            <div className="expanded-actions-grid">
                                                <button className="expanded-action-btn" onClick={() => openCompletedPopup('team', proj)}>
                                                    <Users size={16} style={{ color: '#f09433' }} />
                                                    <span>Team</span>
                                                </button>
                                                <button className="expanded-action-btn" onClick={() => openCompletedPopup('pdf', proj)}>
                                                    <FileText size={16} style={{ color: '#dc2743' }} />
                                                    <span>Report</span>
                                                </button>
                                                <button className="expanded-action-btn" onClick={() => openCompletedPopup('reviews', proj)}>
                                                    <ClipboardCheck size={16} style={{ color: '#bc1888' }} />
                                                    <span>Reviews</span>
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Three Completed Project Details Popups with Instagram styles */}
            {completedPopup.open && completedPopup.data && (
                <Modal 
                    onClose={() => setCompletedPopup(prev => ({ ...prev, open: false }))} 
                    title={
                        completedPopup.type === 'team' ? "Collaborators & Team Details" :
                        completedPopup.type === 'pdf' ? "Project Documentation Report" :
                        "Project Progress Remarks & Reviews"
                    }
                    hideDefaultClose={true}
                    className="completion-otp-modal"
                >
                    <div style={{ padding: '4px 0 0 0' }}>
                        {completedPopup.type === 'team' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {completedPopup.loadingTeam ? (
                                    <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>
                                        <div className="loader-dot" style={{ display: 'inline-block', marginRight: '8px' }} /> Fetching member records...
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {/* Lead Student */}
                                        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '12px 14px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                <strong style={{ color: '#ffffff', fontSize: '14px' }}>{completedPopup.data.student_name}</strong>
                                                <span style={{ fontSize: '10px', color: '#f09433', background: 'rgba(240, 148, 51, 0.12)', padding: '2px 6px', borderRadius: '4px', fontWeight: '700' }}>LEAD INNOVATOR</span>
                                            </div>
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                                                <span>VH: <strong>{completedPopup.data.vh_number}</strong></span>
                                                <span>Dept: <strong>{completedPopup.data.dept_name || 'N/A'}</strong></span>
                                                <span style={{ gridColumn: 'span 2' }}>Email: <strong style={{ wordBreak: 'break-all' }}>{completedPopup.data.email || 'N/A'}</strong></span>
                                                <span>Mobile: <strong>{completedPopup.data.mobile || 'N/A'}</strong></span>
                                                <span>Year: <strong>{completedPopup.data.academic_year || 'N/A'}</strong></span>
                                            </div>
                                        </div>

                                        {/* Team Members */}
                                        {completedPopup.teamDetails.map((member, idx) => (
                                            <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '12px 14px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                    <strong style={{ color: '#ffffff', fontSize: '14px' }}>{member.student_name}</strong>
                                                    <span style={{ fontSize: '10px', color: '#bc1888', background: 'rgba(188, 24, 136, 0.12)', padding: '2px 6px', borderRadius: '4px', fontWeight: '700' }}>COLLABORATOR</span>
                                                </div>
                                                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                                                    <span>VH: <strong>{member.vh_number}</strong></span>
                                                    <span>Dept: <strong>{member.dept_name}</strong></span>
                                                    <span style={{ gridColumn: 'span 2' }}>Email: <strong style={{ wordBreak: 'break-all' }}>{member.email}</strong></span>
                                                    <span>Mobile: <strong>{member.mobile}</strong></span>
                                                    <span>Year: <strong>{member.academic_year}</strong></span>
                                                </div>
                                            </div>
                                        ))}

                                        {completedPopup.teamDetails.length === 0 && (
                                            <div style={{ textAlign: 'center', fontSize: '12px', color: 'rgba(255,255,255,0.4)', padding: '10px' }}>
                                                No team collaborator profiles attached.
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {completedPopup.type === 'pdf' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', textAlign: 'center' }}>
                                {completedPopup.data.supporting_doc ? (
                                    <div style={{ width: '100%' }}>
                                        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px', marginBottom: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                            <FileText size={48} color="#dc2743" style={{ filter: 'drop-shadow(0 4px 10px rgba(220, 39, 67, 0.3))' }} />
                                            <div>
                                                <strong style={{ display: 'block', fontSize: '15px', color: '#ffffff' }}>Project Proposal / Report PDF</strong>
                                                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', wordBreak: 'break-all' }}>
                                                    {completedPopup.data.supporting_doc.split('/').pop()}
                                                </span>
                                            </div>
                                        </div>

                                        <a 
                                            href={`${API_BASE_URL}/${completedPopup.data.supporting_doc}`} 
                                            target="_blank" 
                                            rel="noreferrer" 
                                            className="instagram-gradient-btn"
                                            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', width: '100%', justifyContent: 'center', boxSizing: 'border-box' }}
                                        >
                                            View PDF Document <ExternalLink size={14} />
                                        </a>
                                    </div>
                                ) : (
                                    <div style={{ padding: '30px 10px', color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
                                        No supporting document PDF was uploaded for this project.
                                    </div>
                                )}
                            </div>
                        )}

                        {completedPopup.type === 'reviews' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    {(() => {
                                        let hasRemarks = false;
                                        if (completedPopup.data.review_remarks) {
                                            try {
                                                const remarks = typeof completedPopup.data.review_remarks === 'string' ? JSON.parse(completedPopup.data.review_remarks) : completedPopup.data.review_remarks;
                                                if (remarks && typeof remarks === 'object') {
                                                    return Object.entries(remarks).map(([key, val]) => {
                                                        if (!val || key.endsWith('_draft')) return null;
                                                        hasRemarks = true;
                                                        return (
                                                            <div key={key} style={{ borderBottom: '1px dashed rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
                                                                <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: '#bc1888', letterSpacing: '0.05em', marginBottom: '4px' }}>{key}</div>
                                                                <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.85)', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>{String(val)}</p>
                                                            </div>
                                                        );
                                                    });
                                                }
                                            } catch (e) {
                                                console.error("Error parsing completed review remarks:", e);
                                            }
                                        }
                                        if (!hasRemarks) {
                                            return (
                                                <div style={{ textAlign: 'center', padding: '20px 0', fontSize: '13px', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>
                                                    No review remarks recorded.
                                                </div>
                                            );
                                        }
                                    })()}
                                </div>

                                {completedPopup.data.admin_remarks && (
                                    <div style={{ background: 'rgba(240, 148, 51, 0.04)', borderLeft: '3px solid #f09433', borderRadius: '4px', padding: '12px 14px' }}>
                                        <div style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', color: '#f09433', letterSpacing: '0.05em', marginBottom: '4px' }}>Final Admin Remarks</div>
                                        <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.85)', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>{completedPopup.data.admin_remarks}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        <button 
                            className="cancel-ghost-btn" 
                            style={{ width: '100%', marginTop: '20px' }}
                            onClick={() => setCompletedPopup(prev => ({ ...prev, open: false }))}
                        >
                            Close Details
                        </button>
                    </div>
                </Modal>
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
                /* Premium Completion OTP Modal Styling */
                .completion-otp-modal {
                    position: relative;
                    width: 460px;
                    max-width: calc(100vw - 32px);
                    background: linear-gradient(135deg, rgba(17, 12, 33, 0.96), rgba(28, 10, 24, 0.96)) !important;
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(225, 48, 108, 0.25) !important;
                    border-radius: 24px !important;
                    padding: 32px 24px 28px 24px !important;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8), 
                                0 0 40px rgba(225, 48, 108, 0.2) !important;
                    color: #ffffff !important;
                    overflow: hidden;
                    animation: modal-enter 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
                }

                /* Sliding Completed Projects Drawer styling */
                .completed-drawer-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(0, 0, 0, 0.6);
                    backdrop-filter: blur(4px);
                    z-index: 1400;
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1);
                }

                .completed-drawer-overlay.open {
                    opacity: 1;
                    pointer-events: auto;
                }

                .completed-drawer {
                    position: fixed;
                    top: 0;
                    right: 0;
                    width: 380px;
                    max-width: 100vw;
                    height: 100vh;
                    background: linear-gradient(135deg, #0b0713, #150812) !important;
                    border-left: 1px solid rgba(225, 48, 108, 0.2) !important;
                    box-shadow: -10px 0 40px rgba(0, 0, 0, 0.7), 
                                -5px 0 20px rgba(225, 48, 108, 0.05) !important;
                    z-index: 1500;
                    display: flex;
                    flex-direction: column;
                    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                    transform: translateX(100%);
                    box-sizing: border-box;
                }

                .completed-drawer.open {
                    transform: translateX(0);
                }

                .completed-drawer-header {
                    padding: 24px 20px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .completed-drawer-title {
                    font-size: 18px;
                    font-weight: 800;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    background: linear-gradient(90deg, #f09433, #dc2743, #bc1888);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .completed-drawer-close {
                    background: transparent;
                    border: none;
                    color: #94a3b8;
                    cursor: pointer;
                    padding: 6px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                    transition: all 0.2s;
                }

                .completed-drawer-close:hover {
                    background: rgba(255, 255, 255, 0.06);
                    color: #ffffff;
                }

                .completed-drawer-content {
                    flex: 1;
                    overflow-y: auto;
                    padding: 20px;
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                }

                .completed-drawer-content::-webkit-scrollbar {
                    display: none;
                }

                .completed-proj-item {
                    background: rgba(255, 255, 255, 0.02);
                    border: 1px solid rgba(255, 255, 255, 0.06);
                    border-radius: 16px;
                    padding: 16px;
                    cursor: pointer;
                    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                    overflow: hidden;
                    text-align: left;
                }

                .completed-proj-item:hover {
                    background: rgba(255, 255, 255, 0.04);
                    border-color: rgba(255, 255, 255, 0.12);
                    transform: translateY(-2px);
                }

                .completed-proj-item.active {
                    background: rgba(225, 48, 108, 0.03);
                    border-color: rgba(225, 48, 108, 0.25);
                    box-shadow: 0 0 15px rgba(225, 48, 108, 0.05);
                }

                .completed-proj-item .proj-title {
                    font-size: 14px;
                    font-weight: 700;
                    color: #ffffff;
                    line-height: 1.4;
                    margin-bottom: 8px;
                }

                .completed-proj-item .proj-meta {
                    font-size: 12px;
                    color: rgba(255, 255, 255, 0.5);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .completed-proj-item .proj-meta strong {
                    color: #ffffff;
                }

                .completed-proj-expanded {
                    margin-top: 14px;
                    border-top: 1px dashed rgba(255, 255, 255, 0.08);
                    padding-top: 14px;
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    animation: fade-slide-down 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                }

                .completed-proj-expanded .project-id-reveal {
                    background: linear-gradient(135deg, rgba(240, 148, 51, 0.08), rgba(188, 24, 136, 0.08));
                    border: 1px solid rgba(225, 48, 108, 0.15);
                    border-radius: 10px;
                    padding: 8px 12px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    font-size: 12px;
                    color: #fca5a5;
                    font-weight: 600;
                    cursor: default;
                }

                .completed-proj-expanded .project-id-reveal strong {
                    font-family: monospace;
                    font-size: 13px;
                    background: linear-gradient(90deg, #f09433, #dc2743, #bc1888);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .completed-proj-expanded .expanded-actions-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 8px;
                }

                .completed-proj-expanded .expanded-action-btn {
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    color: #cbd5e1;
                    border-radius: 8px;
                    padding: 8px 4px;
                    font-size: 11px;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 6px;
                    transition: all 0.2s;
                    text-transform: uppercase;
                    letter-spacing: 0.02em;
                }

                .completed-proj-expanded .expanded-action-btn:hover {
                    background: rgba(225, 48, 108, 0.06);
                    border-color: rgba(225, 48, 108, 0.25);
                    color: #ffffff;
                    transform: translateY(-1px);
                }

                @keyframes fade-slide-down {
                    from { opacity: 0; transform: translateY(-8px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .completion-otp-modal > div:first-child {
                    border-bottom: 1px solid rgba(225, 48, 108, 0.15) !important;
                    text-align: center !important;
                    font-size: 20px !important;
                    font-weight: 800 !important;
                    letter-spacing: -0.025em;
                    background: linear-gradient(90deg, #f09433, #dc2743, #bc1888) !important;
                    -webkit-background-clip: text !important;
                    -webkit-text-fill-color: transparent !important;
                    padding-bottom: 16px !important;
                    margin-bottom: 20px !important;
                }

                .completion-otp-modal .instagram-gradient-btn {
                    background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%);
                    background-size: 200% 200%;
                    color: #ffffff !important;
                    border: none !important;
                    font-weight: 700 !important;
                    font-size: 14px !important;
                    padding: 12px 24px !important;
                    border-radius: 12px !important;
                    cursor: pointer !important;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
                    box-shadow: 0 4px 15px rgba(220, 39, 67, 0.4) !important;
                    animation: gradient-shift 4s ease infinite;
                }

                .completion-otp-modal .instagram-gradient-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(220, 39, 67, 0.6) !important;
                }

                .completion-otp-modal .instagram-gradient-btn:active {
                    transform: translateY(1px);
                }

                .completion-otp-modal .instagram-gradient-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    transform: none;
                    box-shadow: none !important;
                }

                .completion-otp-modal .cancel-ghost-btn {
                    background: rgba(255, 255, 255, 0.05) !important;
                    border: 1px solid rgba(255, 255, 255, 0.15) !important;
                    color: #e2e8f0 !important;
                    font-weight: 600 !important;
                    font-size: 14px !important;
                    padding: 12px 24px !important;
                    border-radius: 12px !important;
                    cursor: pointer !important;
                    transition: all 0.2s !important;
                }

                .completion-otp-modal .cancel-ghost-btn:hover {
                    background: rgba(255, 255, 255, 0.1) !important;
                    border-color: rgba(255, 255, 255, 0.25) !important;
                    color: #ffffff !important;
                }

                .completion-otp-modal .instagram-warning-banner {
                    background: linear-gradient(135deg, rgba(240, 148, 51, 0.12), rgba(220, 39, 67, 0.12));
                    border: 1px solid rgba(220, 39, 67, 0.3);
                    border-radius: 14px;
                    padding: 14px 16px;
                    font-size: 13px;
                    color: #fca5a5;
                    line-height: 1.5;
                    display: flex;
                    gap: 12px;
                    align-items: flex-start;
                    box-shadow: inset 0 0 12px rgba(220, 39, 67, 0.05);
                }

                .completion-otp-modal .instagram-warning-banner svg {
                    color: #fca5a5;
                    flex-shrink: 0;
                }

                .completion-otp-modal .project-summary-box {
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 16px;
                    padding: 18px;
                    margin: 4px 0;
                    position: relative;
                    overflow: hidden;
                    text-align: left;
                }

                .completion-otp-modal .project-summary-box::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 3px;
                    background: linear-gradient(90deg, #f09433, #dc2743, #bc1888);
                }

                .completion-otp-modal .project-summary-box .title-lbl {
                    font-size: 10px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                    color: rgba(255, 255, 255, 0.4);
                    margin-bottom: 6px;
                }

                .completion-otp-modal .project-summary-box .title-val {
                    font-size: 15px;
                    font-weight: 700;
                    color: #ffffff;
                    line-height: 1.4;
                    text-shadow: 0 2px 4px rgba(0,0,0,0.2);
                }

                .completion-otp-modal .project-summary-box .meta-row {
                    display: flex;
                    gap: 16px;
                    margin-top: 12px;
                    font-size: 12px;
                    color: rgba(255, 255, 255, 0.6);
                }

                .completion-otp-modal .project-summary-box .meta-item strong {
                    color: #ffffff;
                }

                .completion-otp-modal .floating-mail-container {
                    position: relative;
                    width: 90px;
                    height: 90px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 10px auto 10px auto;
                }

                .completion-otp-modal .floating-mail-glow {
                    position: absolute;
                    inset: 10px;
                    background: radial-gradient(circle, rgba(220, 39, 67, 0.4) 0%, rgba(220, 39, 67, 0) 70%);
                    filter: blur(10px);
                    animation: float-glow-pulse 3s ease-in-out infinite alternate;
                }

                .completion-otp-modal .floating-mail-icon {
                    position: relative;
                    width: 64px;
                    height: 64px;
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.01));
                    border: 1px solid rgba(255, 255, 255, 0.15);
                    border-radius: 18px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #ffffff;
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
                    animation: float-slow 4s ease-in-out infinite;
                }

                .completion-otp-modal .otp-box-modern {
                    display: flex;
                    gap: 12px;
                    justify-content: center;
                    margin: 16px 0;
                }

                .completion-otp-modal .otp-input-premium {
                    letter-spacing: 16px;
                    font-size: 32px;
                    font-weight: 800;
                    text-align: center;
                    width: 250px;
                    padding: 12px 12px 12px 28px;
                    border: 2px solid rgba(255, 255, 255, 0.15) !important;
                    border-radius: 16px;
                    outline: none;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    background: rgba(0, 0, 0, 0.3) !important;
                    color: #ffffff !important;
                    font-family: monospace;
                    box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.5) !important;
                }

                .completion-otp-modal .otp-input-premium:focus {
                    border-color: #dc2743 !important;
                    box-shadow: 0 0 15px rgba(220, 39, 67, 0.4), inset 0 2px 8px rgba(0, 0, 0, 0.5) !important;
                    transform: scale(1.02);
                }

                .completion-otp-modal .otp-input-premium::placeholder {
                    color: rgba(255, 255, 255, 0.15);
                }

                .completion-otp-modal .shake-error {
                    animation: shake-error-keyframe 0.4s ease-in-out;
                }

                .completion-otp-modal .success-icon-instagram {
                    width: 80px;
                    height: 80px;
                    background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%);
                    color: #ffffff;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 10px auto 24px auto;
                    border: none;
                    box-shadow: 0 10px 25px rgba(220, 39, 67, 0.4);
                    animation: instagram-pop 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
                }

                .completion-otp-modal .success-icon-instagram svg {
                    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
                }

                .completion-otp-modal .sparkles-container {
                    position: relative;
                    width: 100%;
                    height: 0;
                }

                .completion-otp-modal .sparkle {
                    position: absolute;
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                    opacity: 0;
                }

                .completion-otp-modal .sparkle.sp-1 { top: -60px; left: 20%; background: #f09433; animation: sparkle-rise 2s ease-out infinite; }
                .completion-otp-modal .sparkle.sp-2 { top: -80px; left: 40%; background: #e6683c; animation: sparkle-rise 2.5s ease-out infinite 0.2s; }
                .completion-otp-modal .sparkle.sp-3 { top: -50px; left: 80%; background: #dc2743; animation: sparkle-rise 1.8s ease-out infinite 0.5s; }
                .completion-otp-modal .sparkle.sp-4 { top: -90px; left: 15%; background: #cc2366; animation: sparkle-rise 2.2s ease-out infinite 0.8s; }
                .completion-otp-modal .sparkle.sp-5 { top: -70px; left: 70%; background: #bc1888; animation: sparkle-rise 2s ease-out infinite 1.1s; }
                .completion-otp-modal .sparkle.sp-6 { top: -100px; left: 55%; background: #f09433; animation: sparkle-rise 2.7s ease-out infinite 0.4s; }

                @keyframes modal-enter {
                    from { opacity: 0; transform: scale(0.85) translateY(20px); }
                    to { opacity: 1; transform: scale(1) translateY(0); }
                }

                @keyframes instagram-pop {
                    0% { transform: scale(0); opacity: 0; }
                    70% { transform: scale(1.15); }
                    90% { transform: scale(0.95); }
                    100% { transform: scale(1); opacity: 1; }
                }

                @keyframes pulse-gold {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                    100% { transform: scale(1); }
                }

                @keyframes float-slow {
                    0% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-8px) rotate(2deg); }
                    100% { transform: translateY(0px) rotate(0deg); }
                }

                @keyframes float-glow-pulse {
                    0% { transform: scale(0.9); opacity: 0.6; }
                    100% { transform: scale(1.2); opacity: 0.9; }
                }

                @keyframes gradient-shift {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }

                @keyframes shake-error-keyframe {
                    0%, 100% { transform: translateX(0); }
                    20%, 60% { transform: translateX(-8px); }
                    40%, 80% { transform: translateX(8px); }
                }

                @keyframes sparkle-rise {
                    0% { transform: translateY(20px) scale(0); opacity: 0; }
                    50% { opacity: 0.8; }
                    100% { transform: translateY(-40px) scale(1.2); opacity: 0; }
                }

                .pulsing-confirm-btn {
                    animation: pulse-gold 1s infinite ease-in-out;
                }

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

                .actions-cell { display: flex; gap: 8px; }
                .action-btn-ui { width: 34px; height: 34px; border-radius: 8px; border: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; background: #fff; color: #64748b; }
                .action-btn-ui:hover { border-color: #3b82f6; color: #3b82f6; background: #eff6ff; }
                .action-btn-ui.check-clr:hover { border-color: #22c55e; color: #22c55e; background: #f0fdf4; }
                .action-btn-ui.x-clr:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
                .action-btn-ui.info-clr:hover { border-color: #6366f1; color: #6366f1; background: #f5f3ff; }
                .action-btn-ui:disabled { opacity: 0.3; cursor: not-allowed; background: #f8fafc; pointer-events: none; }

                .modal-content-details { padding: 10px 0; }
                .modal-section-main { margin-bottom: 20px; }
                .modal-section-main h4 { font-size: 12px; font-weight: 700; color: #1e40af; background: #eff6ff; padding: 8px 12px; border-radius: 8px; margin: 0 0 12px 0; }
                .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 12px; }

                .form-group-admin { margin-bottom: 16px; }
                .form-group-admin label { display: block; font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 6px; }
                .form-group-admin input, .form-group-admin textarea { width: 100%; padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 14px; outline: none; transition: all 0.2s; box-sizing: border-box; }
                .modal-actions { display: flex; gap: 12px; margin-top: 24px; padding-top: 20px; border-top: 1px solid #f1f5f9; }
                .modal-actions button { flex: 1; }

                .banner-alert { padding: 12px 16px; border-radius: 10px; font-size: 13px; font-weight: 600; margin-bottom: 15px; }
                .banner-alert.danger { background: #fef2f2; color: #991b1b; border: 1px solid #fee2e2; }

                .ppt-modal-container {
                    width: 95% !important;
                    max-width: 1050px !important;
                    background: #ffffff !important;
                    padding: 24px !important;
                    border-radius: 16px !important;
                    box-sizing: border-box !important;
                }
                .ppt-modal-container > div:last-child {
                    display: none !important;
                }

                /* PPT Presentation Slide Card Styling */
                .ppt-slide-card {
                    background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
                    border-radius: 16px;
                    padding: 32px;
                    color: #f1f5f9;
                    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    font-family: 'Outfit', 'Inter', sans-serif;
                    margin-bottom: 20px;
                    position: relative;
                    overflow: hidden;
                }
                .ppt-slide-card::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 4px;
                    background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);
                }
                .ppt-slide-body {
                    display: flex;
                    gap: 32px;
                }
                .ppt-left-zone {
                    flex: 3;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    min-width: 0;
                }
                .ppt-slide-category {
                    font-size: 11px;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: 0.15em;
                    color: #38bdf8;
                    margin-bottom: 10px;
                    display: inline-block;
                }
                .ppt-slide-title {
                    font-size: 26px;
                    font-weight: 800;
                    color: #ffffff;
                    margin: 0 0 16px 0;
                    line-height: 1.3;
                    letter-spacing: -0.02em;
                }
                .ppt-slide-desc {
                    font-size: 14px;
                    line-height: 1.6;
                    color: #94a3b8;
                    margin-bottom: 24px;
                    white-space: pre-line;
                    background: rgba(255, 255, 255, 0.02);
                    padding: 16px;
                    border-radius: 10px;
                    border: 1px solid rgba(255, 255, 255, 0.05);
                }
                .ppt-links-row {
                    display: flex;
                    gap: 12px;
                    margin-bottom: 20px;
                    flex-wrap: wrap;
                }
                .ppt-pill-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 18px;
                    border-radius: 9999px;
                    font-size: 13px;
                    font-weight: 600;
                    text-decoration: none;
                    transition: all 0.2s ease;
                }
                .ppt-pill-btn.github {
                    background: #1e293b;
                    color: #ffffff;
                    border: 1px solid rgba(255, 255, 255, 0.15);
                }
                .ppt-pill-btn.github:hover {
                    background: #334155;
                    transform: translateY(-2px);
                }
                .ppt-pill-btn.drive {
                    background: #0284c7;
                    color: #ffffff;
                    border: 1px solid rgba(255, 255, 255, 0.15);
                }
                .ppt-pill-btn.drive:hover {
                    background: #0369a1;
                    transform: translateY(-2px);
                }
                .ppt-doc-card {
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 12px;
                    padding: 16px;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    margin-top: 12px;
                }
                .ppt-doc-info {
                    display: flex;
                    flex-direction: column;
                }
                .doc-lbl {
                    font-size: 10px;
                    color: #64748b;
                    text-transform: uppercase;
                    font-weight: 700;
                    letter-spacing: 0.05em;
                }
                .doc-lnk {
                    font-size: 14px;
                    color: #38bdf8;
                    text-decoration: none;
                    font-weight: 600;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    transition: color 0.2s;
                }
                .doc-lnk:hover {
                    color: #7dd3fc;
                }
                .ppt-right-zone {
                    flex: 2;
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                    min-width: 280px;
                }
                .ppt-profile-card {
                    background: rgba(255, 255, 255, 0.02);
                    border: 1px solid rgba(255, 255, 255, 0.06);
                    border-radius: 14px;
                    padding: 20px;
                }
                .ppt-profile-header {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                    padding-bottom: 12px;
                    margin-bottom: 12px;
                }
                .ppt-user-icon {
                    background: rgba(56, 189, 248, 0.1);
                    color: #38bdf8;
                    padding: 6px;
                    border-radius: 50%;
                    width: 32px;
                    height: 32px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .ppt-profile-header h3 {
                    margin: 0;
                    font-size: 15px;
                    font-weight: 700;
                    color: #ffffff;
                }
                .ppt-profile-header span {
                    font-size: 11px;
                    color: #64748b;
                }
                .ppt-profile-details {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                .ppt-detail-row {
                    display: flex;
                    justify-content: space-between;
                    font-size: 12px;
                    border-bottom: 1px dashed rgba(255, 255, 255, 0.05);
                    padding-bottom: 6px;
                }
                .ppt-detail-row:last-child {
                    border-bottom: none;
                    padding-bottom: 0;
                }
                .ppt-detail-row strong {
                    color: #64748b;
                    font-weight: 500;
                }
                .ppt-detail-row span {
                    color: #cbd5e1;
                    font-weight: 600;
                    text-align: right;
                }
                .ppt-team-card {
                    background: rgba(255, 255, 255, 0.02);
                    border: 1px solid rgba(255, 255, 255, 0.06);
                    border-radius: 12px;
                    padding: 16px;
                    display: flex;
                    gap: 12px;
                    align-items: flex-start;
                    color: #cbd5e1;
                    font-size: 12px;
                }
                .ppt-team-card svg {
                    color: #38bdf8;
                    flex-shrink: 0;
                    margin-top: 2px;
                }
                .ppt-team-card strong {
                    display: block;
                    color: #64748b;
                    font-weight: 500;
                    margin-bottom: 4px;
                }
                .ppt-team-card p {
                    margin: 0;
                    color: #cbd5e1;
                    font-weight: 600;
                }
                @media (max-width: 992px) {
                    .ppt-slide-body {
                        flex-direction: column;
                    }
                }
            ` }} />
        </div>
    );
};

export default AdminProjectReview;
