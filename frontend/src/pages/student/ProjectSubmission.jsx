import React, { useState, useEffect } from "react";
import {
    FolderUp, Plus, Trash2, Upload, ChevronDown, CheckCircle, X, FileText, Globe, Code, User, FileBadge2, GraduationCap, Phone, Mail, Award, Activity, Database, AlertCircle, Trash, MessageSquare
} from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import API_BASE_URL from "../../config/api";

const ProjectSubmission = () => {
    const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
    const studentId = userType === "FACULTY" ? localStorage.getItem("aicte_faculty_id") : localStorage.getItem("aicte_student_id");
    
    const [studentInfo, setStudentInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [errors, setErrors] = useState({});
    
    const [formData, setFormData] = useState({
        projectTitle: "",
        projectObjective: "",
        description: "",
        projectOutcomes: "",
        projectApplications: "",
        domain: "",
        labType: "",
        teamMembers: [],
        hasFaculty: false,
        facultyName: "",
        githubLink: "",
        driveLink: "",
        supportingDoc: null
    });

    const [submissionsList, setSubmissionsList] = useState([]);
    const [memberInfo, setMemberInfo] = useState({});
    const [resubmittingId, setResubmittingId] = useState(null);
    const [reviewRemarksModal, setReviewRemarksModal] = useState({ open: false, data: null });

    const domainsList = [
        "Artificial Intelligence & Machine Learning",
        "Internet of Things (IoT)",
        "Additive Manufacturing (3D Printing)",
        "Robotics & Automation",
        "Laser & Optoelectronics",
        "PCB Design & Embedded Systems",
        "Antenna & RF Communication",
        "Cloud & Web Technologies",
        "Design Thinking & Simulation"
    ];

    useEffect(() => {
        const fetchInitialData = async () => {
            if (!studentId) return;
            try {
                // Fetch student stats/profile info
                const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
                const profileResp = await fetch(`${API_BASE_URL}/api/dashboard/student_stats.php?student_id=${studentId}&user_type=${userType}`);
                const profileResult = await profileResp.json();
                if (profileResult.status === "success") {
                    setStudentInfo(profileResult.data.student);
                }

                // Fetch project submissions list
                await fetchSubmissions();

            } catch (err) {
                console.error("Error fetching project submission data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, [studentId]);

    const fetchSubmissions = async () => {
        try {
            const resp = await fetch(`${API_BASE_URL}/project_api.php?action=list&student_id=${studentId}`);
            const result = await resp.json();
            if (result.status === "success") {
                setSubmissionsList(result.data);
            }
        } catch (err) {
            console.error("Error fetching submissions list:", err);
        }
    };

    const handleAddMember = () => {
        if (formData.teamMembers.length >= 5) {
            setErrors(prev => ({ ...prev, teamMembers: "Maximum 5 team members allowed" }));
            return;
        }
        setFormData(prev => ({ ...prev, teamMembers: [...prev.teamMembers, ""] }));
        setErrors(prev => ({ ...prev, teamMembers: null }));
    };

    const removeMember = (index) => {
        const updated = formData.teamMembers.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, teamMembers: updated }));
    };

    const fetchMemberDetails = async (vh) => {
        if (vh.length < 3 || memberInfo[vh]?.loading) return;

        setMemberInfo(prev => ({ ...prev, [vh]: { loading: true } }));

        try {
            const response = await fetch(`${API_BASE_URL}/api/lab/fetch_student_details.php?vh_number=${vh}`);
            const result = await response.json();

            if (result.status === "success") {
                setMemberInfo(prev => ({
                    ...prev,
                    [vh]: {
                        name: result.data.name,
                        department: result.data.department,
                        found: true,
                        loading: false
                    }
                }));
            } else {
                setMemberInfo(prev => ({
                    ...prev,
                    [vh]: {
                        name: "No data found",
                        found: false,
                        loading: false
                    }
                }));
            }
        } catch (err) {
            setMemberInfo(prev => ({
                ...prev,
                [vh]: { loading: false, found: false, name: "Error verifying" }
            }));
        }
    };

    const handleMemberChange = (index, value) => {
        const updated = [...formData.teamMembers];
        updated[index] = value;
        setFormData(prev => ({ ...prev, teamMembers: updated }));

        if (value.toUpperCase().startsWith("VH") && value.length >= 7) {
            fetchMemberDetails(value);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const fileExt = file.name.split('.').pop().toLowerCase();
            const allowedExtensions = ['pdf', 'ppt', 'pptx'];
            if (allowedExtensions.includes(fileExt)) {
                if (file.size > 10 * 1024 * 1024) {
                    setErrors(prev => ({ ...prev, supportingDoc: "File size exceeds 10MB limit" }));
                } else {
                    setFormData(prev => ({ ...prev, supportingDoc: file }));
                    setErrors(prev => ({ ...prev, supportingDoc: null }));
                }
            } else {
                setErrors(prev => ({ ...prev, supportingDoc: "Only PDF and PPT/PPTX files are allowed" }));
            }
        }
    };

    const handleRemoveFile = (e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        setFormData(prev => ({ ...prev, supportingDoc: null }));
        const fileInput = document.getElementById('projectFileInput');
        if (fileInput) fileInput.value = "";
    };

    const handleResubmitClick = (id) => {
        setResubmittingId(id);
        const resubmitInput = document.getElementById('resubmitFileInput');
        if (resubmitInput) resubmitInput.click();
    };

    const handleResubmitFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!resubmittingId) {
            alert("No active project submission selected for resubmitting.");
            return;
        }

        const fileExt = file.name.split('.').pop().toLowerCase();
        const allowedExtensions = ['pdf', 'ppt', 'pptx'];
        if (!allowedExtensions.includes(fileExt)) {
            alert("Only PDF and PPT/PPTX files are allowed");
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            alert("File size exceeds 10MB limit");
            return;
        }

        const fd = new FormData();
        fd.append('action', 'resubmit');
        fd.append('project_id', resubmittingId);
        fd.append('supporting_doc', file);

        setSubmitting(true);
        setStatusMessage("⌛ Uploading project report resubmission...");

        try {
            const response = await fetch(`${API_BASE_URL}/project_api.php`, {
                method: 'POST',
                body: fd
            });
            const result = await response.json();
            if (result.status === "success") {
                setStatusMessage("✅ Project report resubmitted successfully!");
                fetchSubmissions();
            } else {
                setStatusMessage(`❌ Error: ${result.message}`);
            }
        } catch (error) {
            console.error("Resubmit Error:", error);
            setStatusMessage("❌ Connection error. Please try again.");
        } finally {
            setSubmitting(false);
            setResubmittingId(null);
            e.target.value = "";
            setTimeout(() => setStatusMessage(""), 5000);
        }
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.projectTitle.trim()) {
            newErrors.projectTitle = "Project Title is required";
        }
        if (!formData.projectObjective.trim()) {
            newErrors.projectObjective = "Project Objective is required";
        }
        if (!formData.description.trim()) {
            newErrors.description = "Project Description is required";
        }
        if (!formData.projectOutcomes.trim()) {
            newErrors.projectOutcomes = "Project Outcomes is required";
        }
        if (!formData.projectApplications.trim()) {
            newErrors.projectApplications = "Project Applications is required";
        }
        if (formData.teamMembers.some(m => m && !m.toUpperCase().startsWith("VH"))) {
            newErrors.teamMembers = "Invalid VH Number: Must start with 'VH'";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setSubmitting(true);
        setStatusMessage("");
        
        try {
            const fd = new FormData();
            fd.append('action', 'submit');
            fd.append('student_id', studentId);
            fd.append('user_type', userType);
            fd.append('student_name', studentInfo?.name || '');
            fd.append('vh_number', studentInfo?.roll || '');
            fd.append('dept_name', studentInfo?.department || '');
            fd.append('academic_year', studentInfo?.academicYear || '');
            fd.append('mobile', studentInfo?.mobile_number || '');
            fd.append('email', studentInfo?.email || '');

            fd.append('project_title', formData.projectTitle);
            fd.append('project_objective', formData.projectObjective);
            fd.append('description', formData.description);
            fd.append('project_outcomes', formData.projectOutcomes);
            fd.append('project_applications', formData.projectApplications);
            fd.append('domain', "General");
            fd.append('lab_type', "");
            
            const validMembers = formData.teamMembers.filter(m => m.trim() !== "");
            fd.append('team_members', JSON.stringify(validMembers));
            fd.append('has_faculty', "false");
            fd.append('faculty_name', "");
            
            fd.append('github_link', "");
            fd.append('drive_link', "");

            if (formData.supportingDoc) {
                fd.append('supporting_doc', formData.supportingDoc);
            }

            const response = await fetch(`${API_BASE_URL}/project_api.php`, {
                method: 'POST',
                body: fd
            });

            const result = await response.json();
            if (result.status === "success") {
                setStatusMessage("✅ Project submitted successfully!");
                // Clear form
                setFormData({
                    projectTitle: "",
                    projectObjective: "",
                    description: "",
                    projectOutcomes: "",
                    projectApplications: "",
                    domain: "",
                    labType: "",
                    teamMembers: [],
                    hasFaculty: false,
                    facultyName: "",
                    githubLink: "",
                    driveLink: "",
                    supportingDoc: null
                });
                // Reload list
                fetchSubmissions();
            } else {
                setStatusMessage(`❌ Error: ${result.message}`);
            }
        } catch (error) {
            console.error("Submission Error:", error);
            setStatusMessage("❌ Connection error. Please try again.");
        } finally {
            setSubmitting(false);
            setTimeout(() => setStatusMessage(""), 5000);
        }
    };

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>Loading Project Workspace...</div>;
    }

    return (
        <div className="lab-workspace-premium">
            <div className="workspace-header-premium">
                <div className="workspace-title-area">
                    <div className="workspace-icon-box">
                        <FolderUp size={24} color="#3B82F6" />
                    </div>
                    <div>
                        <h1 className="workspace-title">Project Submission Portal</h1>
                        <p className="workspace-subtitle">Submit your innovative IDEA Lab projects, repository links, and team configurations.</p>
                    </div>
                </div>
                <div className="workspace-kpi-strip">
                    <div className="kpi-card">
                        <div className="kpi-icon-wrap blue-glow"><Database size={18} /></div>
                        <div className="kpi-data">
                            <span className="kpi-label">Submissions</span>
                            <span className="kpi-val">{submissionsList.length}</span>
                        </div>
                    </div>
                    <div className="kpi-divider" />
                    <div className="kpi-card">
                        <div className="kpi-icon-wrap green-glow"><CheckCircle size={18} /></div>
                        <div className="kpi-data">
                            <span className="kpi-label">Approved</span>
                            <span className="kpi-val">{submissionsList.filter(s => s.status === 'Approved').length}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="workspace-main-layout">
                <div className="workspace-left-col">
                    {/* Student Info (Card) */}
                    <div className="glass-card">
                        <div className="glass-card-header">
                            <User size={18} className="header-icon" />
                            <h2>Lead Innovator Details</h2>
                        </div>
                        <div className="details-grid">
                            <div className="detail-item">
                                <User size={16} className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-lbl">Lead Name</span>
                                    <span className="detail-val">{studentInfo?.name || "-"}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <FileBadge2 size={16} className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-lbl">VH Number</span>
                                    <span className="detail-val">{studentInfo?.roll || "-"}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <GraduationCap size={16} className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-lbl">Department / Year</span>
                                    <span className="detail-val">{studentInfo?.department || "-"} ({studentInfo?.academicYear || "-"})</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <Mail size={16} className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-lbl">College Email</span>
                                    <span className="detail-val">{studentInfo?.email || "-"}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Submission Form */}
                    <div className="glass-card">
                        <div className="glass-card-header">
                            <FolderUp size={18} className="header-icon" />
                            <h2>Project Details</h2>
                        </div>
                        <form onSubmit={handleSubmit} className="form-stack-premium">
                            
                            <div className="form-grid-2-premium">
                                {/* Project Title */}
                                <div className="form-group-premium" style={{ gridColumn: 'span 2' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>Project Title *</label>
                                    <input
                                        type="text"
                                        className="glass-input"
                                        placeholder="Enter project title"
                                        value={formData.projectTitle}
                                        onChange={e => setFormData(prev => ({ ...prev, projectTitle: e.target.value }))}
                                    />
                                    {errors.projectTitle && <p className="error-text-premium">{errors.projectTitle}</p>}
                                </div>

                                {/* Project Objective */}
                                <div className="form-group-premium">
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>Project Objective *</label>
                                    <textarea
                                        className="glass-textarea"
                                        placeholder="Enter main objective or goal of the project..."
                                        style={{ height: '110px', resize: 'vertical' }}
                                        value={formData.projectObjective}
                                        onChange={e => setFormData(prev => ({ ...prev, projectObjective: e.target.value }))}
                                    />
                                    {errors.projectObjective && <p className="error-text-premium">{errors.projectObjective}</p>}
                                </div>

                                {/* Project Outcomes */}
                                <div className="form-group-premium">
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>Project Outcomes *</label>
                                    <textarea
                                        className="glass-textarea"
                                        placeholder="Enter expected outcomes of the project..."
                                        style={{ height: '110px', resize: 'vertical' }}
                                        value={formData.projectOutcomes}
                                        onChange={e => setFormData(prev => ({ ...prev, projectOutcomes: e.target.value }))}
                                    />
                                    {errors.projectOutcomes && <p className="error-text-premium">{errors.projectOutcomes}</p>}
                                </div>

                                {/* Project Applications */}
                                <div className="form-group-premium">
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>Project Applications *</label>
                                    <textarea
                                        className="glass-textarea"
                                        placeholder="Enter real-world applications of the project..."
                                        style={{ height: '110px', resize: 'vertical' }}
                                        value={formData.projectApplications}
                                        onChange={e => setFormData(prev => ({ ...prev, projectApplications: e.target.value }))}
                                    />
                                    {errors.projectApplications && <p className="error-text-premium">{errors.projectApplications}</p>}
                                </div>

                                {/* Project Description */}
                                <div className="form-group-premium">
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>Project Description *</label>
                                    <textarea
                                        className="glass-textarea"
                                        placeholder="Enter detailed description of the project..."
                                        style={{ height: '110px', resize: 'vertical' }}
                                        value={formData.description}
                                        onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                    />
                                    {errors.description && <p className="error-text-premium">{errors.description}</p>}
                                </div>
                            </div>

                            {/* Team Configuration */}
                            <div className="team-section-glass" style={{ marginBottom: '20px' }}>
                                <div className="team-header-glass">
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>Collaborator Team Members</label>
                                    <button type="button" className="btn-add-glass" onClick={handleAddMember}>
                                        <Plus size={14} /> Add Member
                                    </button>
                                </div>
                                <div className="team-grid-glass">
                                    {formData.teamMembers.map((vh, idx) => (
                                        <div key={idx} className="team-member-input-glass">
                                            <input
                                                className="glass-input small"
                                                placeholder={`Member ${idx + 1} VH Number`}
                                                value={vh}
                                                onChange={e => handleMemberChange(idx, e.target.value)}
                                            />
                                            <button type="button" className="btn-remove-glass" onClick={() => removeMember(idx)}>
                                                <X size={14} />
                                            </button>
                                            {vh && memberInfo[vh] && (
                                                <div className={`member-validation-glass ${memberInfo[vh].loading ? 'loading' : memberInfo[vh].found ? 'success' : 'error'}`}>
                                                    {memberInfo[vh].loading ? (
                                                        <><div className="loader-dot" /> Verifying...</>
                                                    ) : memberInfo[vh].found ? (
                                                        <><CheckCircle size={12} /> {memberInfo[vh].name}</>
                                                    ) : (
                                                        <><X size={12} /> Invalid VH</>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                {errors.teamMembers && <p className="error-text-premium">{errors.teamMembers}</p>}
                            </div>


                            <button
                                type="submit"
                                className="submit-btn-premium"
                                disabled={submitting}
                            >
                                {submitting ? "Submitting..." : "Submit Project Proposal"}
                            </button>

                            {statusMessage && (
                                <div className={`status-banner-glass ${statusMessage.includes('✅') ? 'success' : 'error'}`}>
                                    {statusMessage}
                                </div>
                              )}

                        </form>
                    </div>
                </div>

                {/* Submissions List Column */}
                <div className="workspace-right-col">
                    <div className="glass-card">
                        <div className="glass-card-header">
                            <Award size={18} className="header-icon" />
                            <h2>Submission History</h2>
                        </div>
                        
                        {submissionsList.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px 0', color: '#94A3B8' }}>
                                <AlertCircle size={32} style={{ margin: '0 auto 12px auto', color: '#64748B' }} />
                                <p style={{ margin: 0, fontSize: '14px' }}>No projects submitted yet.</p>
                            </div>
                        ) : (
                            <div className="status-bars-container">
                                {submissionsList.map((sub, idx) => (
                                    <div key={sub.id} className="glass-panel" style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '70%' }}>
                                                {sub.project_title}
                                            </h3>
                                            <span style={{ 
                                                fontSize: '11px', 
                                                fontWeight: '700', 
                                                padding: '4px 8px', 
                                                borderRadius: '20px', 
                                                background: sub.status === 'Approved' ? 'rgba(16, 185, 129, 0.15)' : sub.status === 'Rejected' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                                color: sub.status === 'Approved' ? '#34D399' : sub.status === 'Rejected' ? '#F87171' : '#FBBF24'
                                            }}>
                                                {sub.status}
                                            </span>
                                        </div>
                                        <span style={{ fontSize: '12px', color: '#94A3B8' }}>{sub.domain}</span>
                                        <div style={{ display: 'flex', gap: '12px', marginTop: '8px', fontSize: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                                            {sub.github_link && (
                                                <a href={sub.github_link} target="_blank" rel="noreferrer" style={{ color: '#60A5FA', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <Code size={12} /> GitHub
                                                </a>
                                            )}
                                            {sub.drive_link && (
                                                <a href={sub.drive_link} target="_blank" rel="noreferrer" style={{ color: '#60A5FA', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <Globe size={12} /> Drive
                                                </a>
                                            )}
                                            {sub.supporting_doc && (
                                                <a href={`${API_BASE_URL}/${sub.supporting_doc}`} target="_blank" rel="noreferrer" style={{ color: '#34D399', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <FileText size={12} /> {sub.supporting_doc.toLowerCase().endsWith('.pdf') ? 'PDF Report' : 'PPT Report'}
                                                </a>
                                            )}
                                            <button 
                                                type="button" 
                                                onClick={() => setReviewRemarksModal({ open: true, data: sub })}
                                                style={{ 
                                                    background: 'rgba(255, 255, 255, 0.05)', 
                                                    border: '1px solid rgba(255, 255, 255, 0.1)', 
                                                    color: '#E2E8F0', 
                                                    padding: '6px 12px', 
                                                    borderRadius: '6px', 
                                                    fontSize: '11px', 
                                                    fontWeight: '700', 
                                                    cursor: 'pointer', 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    gap: '4px',
                                                    transition: 'all 0.2s'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                                                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                                                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                                }}
                                            >
                                                <MessageSquare size={12} /> Remarks
                                            </button>
                                            {String(sub.student_id) === String(studentId) && (sub.status === 'Approved' || sub.status === 'Resubmitted' || sub.status === 'Completed') && (
                                                <button 
                                                    type="button" 
                                                    onClick={() => handleResubmitClick(sub.id)}
                                                    style={{ 
                                                        background: !sub.supporting_doc ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.1)', 
                                                        border: !sub.supporting_doc ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(59, 130, 246, 0.3)', 
                                                        color: !sub.supporting_doc ? '#34D399' : '#60A5FA', 
                                                        padding: '6px 12px', 
                                                        borderRadius: '6px', 
                                                        fontSize: '11px', 
                                                        fontWeight: '700', 
                                                        cursor: 'pointer', 
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        gap: '4px',
                                                        marginLeft: 'auto',
                                                        transition: 'all 0.2s'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.background = !sub.supporting_doc ? 'rgba(16, 185, 129, 0.2)' : 'rgba(59, 130, 246, 0.2)';
                                                        e.currentTarget.style.borderColor = !sub.supporting_doc ? 'rgba(16, 185, 129, 0.5)' : 'rgba(59, 130, 246, 0.5)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.background = !sub.supporting_doc ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.1)';
                                                        e.currentTarget.style.borderColor = !sub.supporting_doc ? 'rgba(16, 185, 129, 0.3)' : 'rgba(59, 130, 246, 0.3)';
                                                    }}
                                                >
                                                    <Upload size={12} /> {!sub.supporting_doc ? "Upload PDF Report" : "Re-submit PDF"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <input
                            id="resubmitFileInput"
                            type="file"
                            accept=".pdf,.ppt,.pptx"
                            style={{ display: 'none' }}
                            onChange={handleResubmitFileChange}
                        />
                    </div>
                </div>
            </div>

            {reviewRemarksModal.open && reviewRemarksModal.data && (
                <Modal 
                    onClose={() => setReviewRemarksModal({ open: false, data: null })} 
                    title="Project Evaluation & Remarks History"
                    hideDefaultClose={true}
                    className="student-remarks-modal"
                >
                    <div style={{ padding: '8px' }}>
                        <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '20px' }}>
                            <h3 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: '700', color: '#FFF' }}>
                                {reviewRemarksModal.data.project_title}
                            </h3>
                            <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#94A3B8' }}>
                                <span>Status: <strong style={{ color: '#60A5FA' }}>{reviewRemarksModal.data.status}</strong></span>
                                <span>Assigned ID: <strong>{reviewRemarksModal.data.assigned_project_id || 'N/A'}</strong></span>
                            </div>
                        </div>

                        {/* Main Approval Remarks */}
                        <div style={{ marginBottom: '20px', background: 'rgba(59, 130, 246, 0.05)', borderLeft: '4px solid #3b82f6', padding: '14px 16px', borderRadius: '4px' }}>
                            <h4 style={{ margin: '0 0 6px 0', fontSize: '12px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Decision Feedback / Remarks</h4>
                            <p style={{ margin: 0, fontSize: '13px', color: '#CBD5E1', lineHeight: '1.5' }}>
                                {reviewRemarksModal.data.admin_remarks || "No decision remarks recorded yet."}
                            </p>
                        </div>

                        {/* Progress Review History */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <h4 style={{ margin: '0 0 4px 0', fontSize: '12px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Review Session Milestones</h4>
                            {(() => {
                                let remarksObj = {};
                                if (reviewRemarksModal.data.review_remarks) {
                                    try {
                                        remarksObj = JSON.parse(reviewRemarksModal.data.review_remarks);
                                    } catch (e) {
                                        remarksObj = {};
                                    }
                                }
                                const reviewKeys = ["Review 1", "Review 2", "Review 3", "Review 4", "Review 5"];
                                const hasAnyReviewRemarks = reviewKeys.some(key => remarksObj[key] && remarksObj[key].trim() !== "");
                                
                                if (!hasAnyReviewRemarks) {
                                    return <p style={{ margin: 0, fontSize: '13px', color: '#64748B', fontStyle: 'italic' }}>No progress review remarks recorded yet.</p>;
                                }

                                return reviewKeys.map((key) => {
                                    const remark = remarksObj[key];
                                    if (!remark || !remark.trim()) return null;
                                    return (
                                        <div key={key} style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '12px 16px', borderRadius: '10px' }}>
                                            <strong style={{ display: 'block', fontSize: '13px', color: '#60A5FA', marginBottom: '4px' }}>{key}</strong>
                                            <p style={{ margin: 0, fontSize: '13px', color: '#CBD5E1', lineHeight: '1.5' }}>{remark}</p>
                                        </div>
                                    );
                                });
                            })()}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                            <Button variant="secondary" onClick={() => setReviewRemarksModal({ open: false, data: null })}>
                                Close
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}

            <style dangerouslySetInnerHTML={{ __html: `
                :root {
                    --bg-main: #0B0F19;
                    --bg-surface: rgba(17, 24, 39, 0.7);
                    --bg-surface-hover: rgba(31, 41, 55, 0.9);
                    --border-light: rgba(255, 255, 255, 0.08);
                    --border-focus: rgba(59, 130, 246, 0.5);
                    --text-primary: #F3F4F6;
                    --text-secondary: #94A3B8;
                    --text-muted: #64748B;
                    --accent-blue: #3B82F6;
                    --accent-green: #10B981;
                    --accent-red: #EF4444;
                    --shadow-glow: 0 0 20px rgba(59, 130, 246, 0.15);
                }

                .lab-workspace-premium {
                    background-color: var(--bg-main);
                    color: var(--text-primary);
                    min-height: 100vh;
                    font-family: 'Inter', sans-serif;
                    padding: 24px 32px 60px 32px;
                    box-sizing: border-box;
                }

                .workspace-header-premium {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    max-width: 1400px;
                    margin: 0 auto 32px auto;
                    padding-bottom: 24px;
                    border-bottom: 1px solid var(--border-light);
                }

                .workspace-title-area {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .workspace-icon-box {
                    width: 56px; height: 56px;
                    background: rgba(59, 130, 246, 0.1);
                    border: 1px solid rgba(59, 130, 246, 0.2);
                    border-radius: 16px;
                    display: flex; align-items: center; justify-content: center;
                    box-shadow: var(--shadow-glow);
                }

                .workspace-title { font-size: 28px; font-weight: 800; margin: 0 0 6px 0; letter-spacing: -0.02em; color: #FFFFFF !important; text-shadow: 0 0 12px rgba(59, 130, 246, 0.15); }
                .workspace-subtitle { font-size: 14px; color: #CBD5E1 !important; margin: 0; font-weight: 400; line-height: 1.6; }

                .workspace-kpi-strip {
                    display: flex;
                    background: var(--bg-surface);
                    border: 1px solid var(--border-light);
                    border-radius: 16px;
                    padding: 12px 24px;
                    gap: 24px;
                }

                .kpi-card { display: flex; align-items: center; gap: 12px; }
                .kpi-icon-wrap { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
                .kpi-icon-wrap.blue-glow { background: rgba(59, 130, 246, 0.15); color: #60A5FA; }
                .kpi-icon-wrap.green-glow { background: rgba(16, 185, 129, 0.15); color: #34D399; }
                .kpi-data { display: flex; flex-direction: column; }
                .kpi-label { font-size: 12px; color: var(--text-secondary); font-weight: 600; }
                .kpi-val { font-size: 18px; font-weight: 800; color: var(--text-primary); }
                .kpi-divider { width: 1px; background: var(--border-light); }

                .workspace-main-layout {
                    display: flex;
                    gap: 32px;
                    max-width: 1400px;
                    margin: 0 auto;
                }

                .workspace-left-col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 24px; }
                .workspace-right-col { width: 380px; flex-shrink: 0; display: flex; flex-direction: column; gap: 24px; }

                .glass-card, .glass-panel {
                    background: var(--bg-surface);
                    border: 1px solid var(--border-light);
                    border-radius: 20px;
                    padding: 28px;
                    box-shadow: 0 4px 24px rgba(0,0,0,0.2);
                }

                .glass-card-header {
                    display: flex; align-items: center; gap: 12px; margin-bottom: 24px;
                }
                .glass-card-header h2 { font-size: 18px; font-weight: 700; margin: 0; color: #FFFFFF !important; }
                .header-icon { color: var(--accent-blue); }

                .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
                .detail-item {
                    display: flex; align-items: center; gap: 12px;
                    background: rgba(255,255,255,0.03);
                    border: 1px solid var(--border-light);
                    padding: 16px; border-radius: 14px;
                }
                .detail-icon { color: var(--text-secondary); }
                .detail-content { display: flex; flex-direction: column; gap: 4px; }
                .detail-lbl { font-size: 12px; color: var(--text-secondary); font-weight: 500; }
                .detail-val { font-size: 14px; font-weight: 600; color: var(--text-primary); }

                .form-stack-premium { display: flex; flex-direction: column; gap: 20px; }
                .form-grid-2-premium { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
                .form-group-premium label { display: block; font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px; }
                
                .glass-input, .glass-textarea, .glass-select, .dept-selector-glass {
                    width: 100%;
                    background: rgba(0,0,0,0.2);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 12px;
                    color: var(--text-primary);
                    padding: 14px 16px;
                    font-size: 14px;
                    font-family: 'Inter', sans-serif;
                    box-sizing: border-box;
                    transition: all 0.2s;
                }
                .glass-input:focus, .glass-textarea:focus, .glass-select:focus, .dept-selector-glass:hover {
                    border-color: var(--border-focus);
                    outline: none;
                    box-shadow: 0 0 0 3px rgba(59,130,246,0.15);
                    background: rgba(0,0,0,0.3);
                }
                .glass-textarea { height: 120px; resize: none; }
                .select-wrapper-premium { position: relative; }

                .error-text-premium { color: var(--accent-red); font-size: 12px; font-weight: 500; margin: 6px 0 0 0; }

                .dept-selector-glass { display: flex; align-items: center; justify-content: space-between; min-height: 50px; cursor: pointer; padding: 8px 16px;}
                .dept-chips-glass { display: flex; flex-wrap: wrap; gap: 8px; }
                .placeholder-text-glass { color: var(--text-muted); }
                .dept-pill-glass { background: rgba(59, 130, 246, 0.15); border: 1px solid rgba(59, 130, 246, 0.3); color: #60A5FA; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
                .dept-dropdown-glass { position: absolute; top: calc(100% + 8px); left: 0; right: 0; background: var(--bg-surface-hover); border: 1px solid var(--border-light); border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.5); z-index: 100; max-height: 250px; overflow-y: auto; padding: 8px; }
                .dept-drop-item-glass { padding: 12px 16px; border-radius: 8px; font-size: 14px; color: var(--text-secondary); cursor: pointer; display: flex; justify-content: space-between; align-items: center; transition: background 0.2s; }
                .dept-drop-item-glass:hover { background: rgba(255,255,255,0.05); color: var(--text-primary); }
                .dept-drop-item-glass.active { background: rgba(59,130,246,0.1); color: #60A5FA; }

                .team-section-glass { background: rgba(255,255,255,0.02); border: 1px solid var(--border-light); border-radius: 16px; padding: 20px; }
                .team-header-glass { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
                .team-header-glass label { margin: 0; }
                .btn-add-glass { background: transparent; border: none; color: var(--accent-blue); display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; cursor: pointer; transition: color 0.2s; }
                .btn-add-glass:hover { color: #60A5FA; }
                .team-grid-glass { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
                .team-member-input-glass { position: relative; }
                .glass-input.small { padding: 12px 40px 12px 14px; }
                .btn-remove-glass { position: absolute; right: 12px; top: 12px; background: transparent; border: none; color: var(--text-muted); cursor: pointer; padding: 0; }
                .btn-remove-glass:hover { color: var(--accent-red); }
                
                .member-validation-glass { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; margin-top: 8px; margin-left: 4px; }
                .member-validation-glass.loading { color: var(--text-secondary); }
                .member-validation-glass.success { color: var(--accent-green); }
                .member-validation-glass.error { color: var(--accent-red); }
                .loader-dot { width: 8px; height: 8px; border: 2px solid transparent; border-top-color: var(--text-secondary); border-radius: 50%; animation: spin 1s linear infinite; }

                .segmented-control-glass { display: flex; background: rgba(0,0,0,0.2); padding: 4px; border-radius: 12px; width: fit-content; border: 1px solid rgba(255,255,255,0.05); }
                .segmented-control-glass button { background: transparent; border: none; color: var(--text-secondary); padding: 8px 32px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
                .segmented-control-glass button.active { background: var(--accent-blue); color: #fff; box-shadow: 0 2px 10px rgba(59,130,246,0.3); }

                .upload-zone-glass { border: 2px dashed rgba(255,255,255,0.15); border-radius: 16px; padding: 30px; text-align: center; transition: all 0.2s; }
                .upload-zone-glass:hover:not(.has-file) { border-color: var(--accent-blue); background: rgba(59,130,246,0.05); cursor: pointer; }
                .upload-prompt-glass { display: flex; flex-direction: column; align-items: center; gap: 12px; }
                .upload-icon-circle { width: 48px; height: 48px; background: rgba(59, 130, 246, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; }
                .upload-prompt-glass p { color: var(--text-primary); font-size: 14px; font-weight: 500; margin: 0; }
                .upload-prompt-glass span { color: var(--text-muted); font-size: 12px; }
                
                .file-present-glass { display: flex; flex-direction: column; align-items: center; gap: 12px; }
                .file-info-glass { display: flex; align-items: center; gap: 12px; background: rgba(255,255,255,0.05); padding: 8px 16px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); }
                .file-name-glass { font-size: 13px; font-weight: 600; color: var(--text-primary); max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .file-actions-glass button { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); color: #FCA5A5; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; }

                .submit-btn-premium { width: 100%; padding: 16px; background: linear-gradient(135deg, #3B82F6, #2563EB); border: none; border-radius: 12px; color: white; font-size: 16px; font-weight: 700; cursor: pointer; transition: all 0.2s; display: flex; justify-content: center; align-items: center; gap: 12px; margin-top: 16px; box-shadow: 0 8px 24px rgba(59,130,246,0.3); }
                .submit-btn-premium:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(59,130,246,0.4); }
                .submit-btn-premium:disabled { background: rgba(255,255,255,0.1); color: var(--text-muted); box-shadow: none; cursor: not-allowed; }

                .status-banner-glass { padding: 14px; border-radius: 12px; font-size: 13px; font-weight: 600; text-align: center; margin-top: 16px; }
                .status-banner-glass.success { background: rgba(16,185,129,0.1); color: #34D399; border: 1px solid rgba(16,185,129,0.2); }
                .status-banner-glass.error { background: rgba(239,68,68,0.1); color: #F87171; border: 1px solid rgba(239,68,68,0.2); }

                 .student-remarks-modal {
                     width: 95% !important;
                     max-width: 800px !important;
                     background: #0b0f19 !important;
                     border: 1px solid rgba(255, 255, 255, 0.08) !important;
                     border-radius: 20px !important;
                     box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5) !important;
                     scrollbar-width: none !important;
                     -ms-overflow-style: none !important;
                 }
                 .student-remarks-modal::-webkit-scrollbar {
                     display: none !important;
                 }

                @keyframes spin { 100% { transform: rotate(360deg); } }

                @media (max-width: 1100px) {
                    .workspace-main-layout { flex-direction: column; }
                    .workspace-right-col { width: 100%; }
                }
                @media (max-width: 640px) {
                    .form-grid-2-premium { grid-template-columns: 1fr; }
                    .details-grid { grid-template-columns: 1fr; }
                    .team-grid-glass { grid-template-columns: 1fr; }
                    .lab-workspace-premium { padding: 16px; }
                }
            ` }} />
        </div>
    );
};

export default ProjectSubmission;
