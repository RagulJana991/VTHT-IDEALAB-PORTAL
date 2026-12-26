import React, { useState, useEffect } from "react";
import {
    FlaskConical, Plus, Trash2, Upload, ChevronDown, Monitor, Cpu, Cloud, Settings, Database, X, CheckCircle, Eye, User, FileBadge2, GraduationCap, Phone, Mail, FileText, AlertTriangle, Activity, Calendar, CalendarClock, Briefcase, MapPin, RefreshCw
} from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import CustomDateTimePicker from "../../components/ui/CustomDateTimePicker";
import API_BASE_URL from "../../config/api";
import veltechLogo from "../../assets/logos/veltech.png";
import aicteLogo from "../../assets/logos/aicte.jpeg";
import ideaLabLogo from "../../assets/logos/idealab-transparent.png";

const LabAccessRequest = () => {
    const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
    const studentId = userType === "FACULTY" ? localStorage.getItem("aicte_faculty_id") : localStorage.getItem("aicte_student_id");
    const [studentInfo, setStudentInfo] = useState(null);
    const [summary, setSummary] = useState({ labStatus: { approved: 0, pending: 0, rejected: 0 } });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        projectTitle: "",
        purpose: "",
        labType: "",
        departments: [],
        startTime: null,
        endTime: null,
        teamMembers: [""], // Initialize with 1 empty member
        hasFacultyMentor: false,
        facultyMentorName: "",
        supportingDoc: null
    });
    const [myRequestData, setMyRequestData] = useState(null);
    const [viewingDoc, setViewingDoc] = useState(null);
    const [memberInfo, setMemberInfo] = useState({}); // To store { vh: { name, department } }
    const [showDeptDropdown, setShowDeptDropdown] = useState(false);
    const [showLabDropdown, setShowLabDropdown] = useState(false);

    const [labUsage, setLabUsage] = useState([]);

    const iconMap = {
        Monitor, Cpu, Cloud, Settings, Database, FlaskConical
    };

    const departmentList = ["CSE", "CSE(AI&ML)", "AIDS", "IT", "ECE", "CIVIL", "BIOTECH", "MECH", "CHEM"];

    useEffect(() => {
        const fetchData = async () => {
            if (!studentId) return;
            try {
                const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
                const response = await fetch(`${API_BASE_URL}/api/dashboard/student_stats.php?student_id=${studentId}&user_type=${userType}`);
                const result = await response.json();
                if (result.status === "success") {
                    setStudentInfo(result.data.student);
                    setSummary(result.data.summary);
                }

                // Fetch available labs
                const labResp = await fetch(`${API_BASE_URL}/api/lab/available_labs.php`);
                const labResult = await labResp.json();
                if (labResult.status === "success") {
                    const formattedLabs = labResult.data.map(l => ({
                        ...l,
                        icon: iconMap[l.icon] || Monitor
                    }));
                    setLabUsage(formattedLabs);
                }

                // Fetch student's specific lab request data
                const reqResp = await fetch(`${API_BASE_URL}/api/lab/list.php?student_id=${studentId}`);
                const reqResult = await reqResp.json();
                if (reqResult.status === "success" && reqResult.data && reqResult.data.length > 0) {
                    setMyRequestData(reqResult.data[0]);
                }
            } catch (err) {
                console.error("Fetch Error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [studentId]);

    const handleAddMember = () => {
        if (formData.teamMembers.length >= 6) {
            setErrors({ ...errors, teamMembers: "Maximum 6 team members allowed" });
            return;
        }
        setFormData({ ...formData, teamMembers: [...formData.teamMembers, ""] });
        setErrors({ ...errors, teamMembers: null });
    };

    const fetchMemberDetails = async (vh, index) => {
        if (vh.length < 3) return;

        // Skip if already found or loading for this VH
        if (memberInfo[vh]?.loading) return;

        setMemberInfo(prev => ({
            ...prev,
            [vh]: { loading: true }
        }));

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
            console.error("Fetch Member Error:", err);
            setMemberInfo(prev => ({
                ...prev,
                [vh]: { loading: false, found: false, name: "Error fetching" }
            }));
        }
    };

    const handleMemberChange = (index, value) => {
        const updated = [...formData.teamMembers];
        updated[index] = value;
        setFormData({ ...formData, teamMembers: updated });

        // Auto-fetch logic - Only if it starts with VH
        if (value.toUpperCase().startsWith("VH") && value.length >= 7) {
            fetchMemberDetails(value, index);
        } else if (value.length === 0) {
            // Clear info if input is cleared
            setMemberInfo(prev => {
                const newState = { ...prev };
                delete newState[value];
                return newState;
            });
        }
    };

    const removeMember = (index) => {
        if (formData.teamMembers.length <= 1) {
            setErrors({ ...errors, teamMembers: "At least 1 team member VH number is required" });
            return;
        }
        const updated = formData.teamMembers.filter((_, i) => i !== index);
        setFormData({ ...formData, teamMembers: updated });
        setErrors({ ...errors, teamMembers: null });
    };

    const toggleDepartment = (dept) => {
        const current = formData.departments;
        if (current.includes(dept)) {
            setFormData({ ...formData, departments: current.filter(d => d !== dept) });
        } else {
            setFormData({ ...formData, departments: [...current, dept] });
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.type === "application/pdf") {
                setFormData({ ...formData, supportingDoc: file });
                setErrors({ ...errors, supportingDoc: null });
            } else {
                setErrors({ ...errors, supportingDoc: "Please upload a PDF file" });
            }
        }
    };

    const handleRemoveFile = (e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        setFormData({ ...formData, supportingDoc: null });
        // Clear the physical file input value to allow re-selection of the same file
        const fileInput = document.getElementById('fileInput');
        if (fileInput) fileInput.value = "";
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.projectTitle) newErrors.projectTitle = "Project Title is required";
        if (!formData.purpose) newErrors.purpose = "Description is required";
        if (!formData.labType) newErrors.labType = "Lab Type is required";
        if (formData.departments.length === 0) newErrors.departments = "Department is required";
        if (!formData.startTime) newErrors.startTime = "Start Date & Time is required";
        if (!formData.endTime) newErrors.endTime = "End Date & Time is required";

        if (formData.hasFacultyMentor && !formData.facultyMentorName) {
            newErrors.facultyMentorName = "Faculty name is required when guidance is selected";
        }

        if (formData.teamMembers.length === 0 || formData.teamMembers.every(m => !m)) {
            newErrors.teamMembers = "At least 1 team member VH number is required";
        } else if (formData.teamMembers.some(m => !m)) {
            newErrors.teamMembers = "VH number cannot be empty";
        } else if (formData.teamMembers.some(m => !m.toUpperCase().startsWith("VH"))) {
            newErrors.teamMembers = "Invalid VH Number: Must start with 'VH'";
        }

        // if (!formData.supportingDoc) newErrors.supportingDoc = "Supporting Document is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const formatForMySQL = (date) => {
        if (!date) return null;
        const d = new Date(date);
        const pad = (n) => n.toString().padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setSubmitting(true);
        setStatusMessage("");
        try {
            const fd = new FormData();
            const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
            fd.append('student_id', studentId);
            fd.append('user_type', userType);
            fd.append('student_name', studentInfo.name);
            fd.append('vh_number', studentInfo.roll);
            fd.append('dept_name', studentInfo.department);
            fd.append('academic_year', studentInfo.academicYear);
            fd.append('mobile', studentInfo.mobile_number);
            fd.append('email', studentInfo.email);

            fd.append('project_title', formData.projectTitle);
            fd.append('purpose', formData.purpose);
            fd.append('lab_type', formData.labType);
            fd.append('target_depts', JSON.stringify(formData.departments));
            fd.append('start_time', formatForMySQL(formData.startTime));
            fd.append('end_time', formatForMySQL(formData.endTime));
            fd.append('team_members', JSON.stringify(formData.teamMembers));
            fd.append('has_faculty', formData.hasFacultyMentor);
            fd.append('faculty_name', formData.facultyMentorName);

            if (formData.supportingDoc) {
                fd.append('supporting_doc', formData.supportingDoc);
            }

            const response = await fetch(`${API_BASE_URL}/api/lab/request.php`, {
                method: 'POST',
                body: fd
            });

            const result = await response.json();
            if (result.status === "success") {
                setStatusMessage("✅ Request submitted successfully!");
                // Optionally reset form
                setFormData({
                    projectTitle: "",
                    purpose: "",
                    labType: "",
                    departments: [],
                    startTime: null,
                    endTime: null,
                    teamMembers: [""],
                    hasFacultyMentor: false,
                    facultyMentorName: "",
                    supportingDoc: null
                });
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

    const isFormReady = () => {
        const hasBasicInfo = formData.projectTitle && formData.purpose && formData.labType && formData.departments.length > 0 && formData.startTime && formData.endTime;
        const hasFacultyIfSelected = !formData.hasFacultyMentor || (formData.hasFacultyMentor && formData.facultyMentorName);
        const hasTeamMembers = formData.teamMembers.length > 0 && formData.teamMembers.every(m => m.trim() !== "");
        return hasBasicInfo && hasFacultyIfSelected && hasTeamMembers;
    };

    const getLabStatus = (used, total) => {
        const percent = Math.round((used / total) * 100);
        if (percent >= 100) return { label: "Full", color: "#991b1b", gradient: "linear-gradient(90deg, #EF4444, #991B1B)", glow: true };
        if (percent >= 86) return { label: "Almost Full", color: "#ef4444", gradient: "linear-gradient(90deg, #EF4444, #B91C1C)", glow: true };
        if (percent >= 61) return { label: "Filling Fast", color: "#f59e0b", gradient: "linear-gradient(90deg, #F59E0B, #EA580C)", glow: false };
        return { label: "Available", color: "#22c55e", gradient: "linear-gradient(90deg, #22C55E, #16A34A)", glow: false };
    };

    const getDurationText = (start, end) => {
        if (!start || !end) return "";
        const diffMs = new Date(end) - new Date(start);
        if (diffMs <= 0) return "Invalid time range";

        const diffMin = Math.floor(diffMs / 60000);
        const diffHrs = Math.floor(diffMin / 60);
        const minsRemaining = diffMin % 60;
        const diffDays = Math.floor(diffHrs / 24);
        const hrsRemaining = diffHrs % 24;

        if (diffDays > 0) {
            return `${diffDays} Day${diffDays > 1 ? 's' : ''} ${hrsRemaining} Hour${hrsRemaining !== 1 ? 's' : ''}`;
        }
        if (diffHrs > 0) {
            return `${diffHrs} Hour${diffHrs > 1 ? 's' : ''} ${minsRemaining} Minute${minsRemaining !== 1 ? 's' : ''}`;
        }
        return `${diffMin} Minute${diffMin !== 1 ? 's' : ''}`;
    };

    const formatSummaryDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleString('en-US', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        }).replace(',', '');
    };

    const handleDownloadApprovalLetter = () => {
        if (!myRequestData || myRequestData.status !== "Approved") {
            alert("No approved request found to generate a letter.");
            return;
        }

        const teamMembers = myRequestData.team_members && myRequestData.team_members.length > 0
            ? myRequestData.team_members.filter(m => m.trim() !== "").join(", ")
            : "None";
            
        const facultyStr = myRequestData.has_faculty == 1 
            ? myRequestData.faculty_name 
            : "N/A";

        const printWindow = window.open('', '', 'width=800,height=900');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Approval Letter - ${studentInfo?.name || "Student"}</title>
                    <style>
                        body { font-family: 'Times New Roman', Times, serif; padding: 15px 25px; color: #1e293b; line-height: 1.25; max-width: 800px; margin: 0 auto; position: relative; overflow-x: hidden; }
                        
                        .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-15deg); color: rgba(16, 185, 129, 0.08); border: 15px solid rgba(16, 185, 129, 0.08); border-radius: 50%; width: 400px; height: 400px; display: flex; flex-direction: column; justify-content: center; align-items: center; font-size: 50px; font-weight: 900; z-index: -1; pointer-events: none; text-align: center; }
                        .watermark .stars { font-size: 50px; letter-spacing: 20px; margin-top: 10px; }
                        
                        .header-container { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 12px; }
                        .header-left img, .header-right img { height: 60px; object-fit: contain; }
                        .header-right { display: flex; gap: 10px; }
                        .header-center { text-align: center; flex: 1; padding: 0 10px; }
                        
                        .college-name { font-size: 20px; font-weight: 900; text-transform: uppercase; margin-bottom: 2px; background: linear-gradient(90deg, #224aa8, #b56fdc); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
                        .college-sub { font-size: 13px; font-weight: bold; color: #1e293b; margin-bottom: 2px; }
                        .college-auth { font-size: 12px; font-weight: bold; color: #1D4ED8; margin-bottom: 2px; }
                        .college-affil { font-size: 11px; color: #334155; }
                        
                        .title { text-align: center; font-size: 16px; font-weight: bold; color: #334155; margin-bottom: 10px; text-decoration: underline; text-transform: uppercase; }
                        .date { text-align: right; margin-bottom: 10px; font-size: 13px; color: #64748b; }
                        .content { margin-bottom: 12px; font-size: 14px; }
                        .content p { margin-top: 0; margin-bottom: 6px; }
                        .details-table { width: 100%; border-collapse: collapse; margin-bottom: 15px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
                        .details-table th, .details-table td { padding: 7px 12px; border: 1px solid #e2e8f0; text-align: left; font-size: 12px; }
                        .details-table th { background-color: #f8fafc; font-weight: 600; color: #475569; width: 35%; }
                        .admin-section th { background-color: #EFF6FF; color: #1E3A8A; }
                        .footer { margin-top: 25px; display: flex; justify-content: space-between; align-items: flex-end; }
                        .signature-block { text-align: center; }
                        .signature-line { border-top: 1px solid #1e293b; width: 180px; margin-bottom: 5px; }
                        .signature-title { font-size: 13px; font-weight: 600; color: #475569; }
                        .stamp { color: #10B981; font-weight: 800; font-size: 18px; border: 2px solid #10B981; padding: 8px 18px; display: inline-block; transform: rotate(-5deg); border-radius: 8px; opacity: 0.8; }
                    </style>
                </head>
                <body>
                    <div class="watermark">
                        <div>APPROVED</div>
                        <div class="stars">★★★</div>
                    </div>
                    
                    <div class="header-container">
                        <div class="header-left">
                            <img src="${window.location.origin}${veltechLogo}" alt="Vel Tech Logo" />
                        </div>
                        <div class="header-center">
                            <div class="college-name">VEL TECH HIGH TECH</div>
                            <div class="college-sub">Dr. Rangarajan Dr. Sakunthala Engineering College</div>
                            <div class="college-auth">An Autonomous Institution</div>
                            <div class="college-affil">Approved by AICTE, New Delhi | Affiliated to Anna University, Chennai</div>
                            <div style="font-size:14px; font-weight:bold; color:#1D4ED8; margin-top:5px;">AICTE IDEA Lab</div>
                        </div>
                        <div class="header-right">
                            <img src="${window.location.origin}${aicteLogo}" alt="AICTE Logo" />
                            <img src="${window.location.origin}${ideaLabLogo}" alt="IDEA Lab Logo" />
                        </div>
                    </div>
                    
                    <div class="title" style="margin-top: 10px;">OFFICIAL LAB ACCESS APPROVAL</div>
                    <div class="date"><strong>Date of Issue:</strong> ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                    <div class="content">
                        <p>To Whom It May Concern,</p>
                        <p>This document certifies that the following student(s) have been granted official access to the AICTE IDEA Lab facilities for the purpose of their project execution.</p>
                    </div>
                    <table class="details-table">
                        <tr><th>Primary Applicant</th><td><strong>${studentInfo?.name || "N/A"}</strong></td></tr>
                        <tr><th>VH Number</th><td>${studentInfo?.roll || "N/A"}</td></tr>
                        <tr><th>Department</th><td>${studentInfo?.department || "N/A"}</td></tr>
                        <tr><th>Team Members (VH)</th><td>${teamMembers}</td></tr>
                        <tr><th>Faculty Guidance</th><td>${facultyStr}</td></tr>
                        <tr><th>Project Title</th><td>${myRequestData.project_title || "Not Specified"}</td></tr>
                        <tr><th>Lab Allocated</th><td>${myRequestData.lab_type || "Not Selected"}</td></tr>
                        <tr><th>Access Duration</th><td>${formatSummaryDate(myRequestData.start_time)} &mdash; ${formatSummaryDate(myRequestData.end_time)}</td></tr>
                        
                        <tr class="admin-section"><th>Assigned Room No.</th><td><strong>${myRequestData.lab_room || "TBD"}</strong></td></tr>
                        <tr class="admin-section"><th>Lab Coordinator</th><td>${myRequestData.supervisor || "Not Assigned"}</td></tr>
                        <tr class="admin-section"><th>Admin Remarks</th><td>${myRequestData.admin_remarks || "None"}</td></tr>
                        
                        <tr><th>Authorization Status</th><td style="color: #10B981; font-weight: 700;">APPROVED</td></tr>
                    </table>
                    <div class="footer">
                        <div class="stamp">OFFICIALLY APPROVED</div>
                        <div class="signature-block">
                            <div class="signature-line"></div>
                            <div class="signature-title">Lab Administrator</div>
                            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">AICTE IDEA Lab</div>
                        </div>
                    </div>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 500);
    };

    if (loading) return <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>Loading Laboratory Workspace...</div>;

    const availableLabCount = labUsage.filter(l => (l.used / l.total) < 1).length;
    const totalCapacity = labUsage.reduce((acc, lab) => acc + lab.total, 0);
    const totalUsed = labUsage.reduce((acc, lab) => acc + lab.used, 0);
    const overallOccupancy = totalCapacity > 0 ? Math.round((totalUsed / totalCapacity) * 100) : 0;
    const myRequestCount = (summary?.labStatus?.approved || 0) + (summary?.labStatus?.pending || 0);

    return (
        <div className="lab-workspace-premium">
            <div className="workspace-header-premium">
                <div className="workspace-title-area">
                    <div className="workspace-icon-box">
                        <FlaskConical size={24} color="#3B82F6" />
                    </div>
                    <div>
                        <h1 className="workspace-title">Lab Access Workspace</h1>
                        <p className="workspace-subtitle">Reserve innovation labs, submit projects, and collaborate with your team.</p>
                    </div>
                </div>
                <div className="workspace-kpi-strip">
                    <div className="kpi-card">
                        <div className="kpi-icon-wrap blue-glow"><Monitor size={18} /></div>
                        <div className="kpi-data">
                            <span className="kpi-label">Available Labs</span>
                            <span className="kpi-val">{availableLabCount}</span>
                        </div>
                    </div>
                    <div className="kpi-divider" />
                    <div className="kpi-card">
                        <div className="kpi-icon-wrap green-glow"><Activity size={18} /></div>
                        <div className="kpi-data">
                            <span className="kpi-label">Current Occupancy</span>
                            <span className="kpi-val">{overallOccupancy}%</span>
                        </div>
                    </div>
                    <div className="kpi-divider" />
                    <div className="kpi-card">
                        <div className="kpi-icon-wrap purple-glow"><FileText size={18} /></div>
                        <div className="kpi-data">
                            <span className="kpi-label">My Requests</span>
                            <span className="kpi-val">{myRequestCount}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="workspace-main-layout">
                <div className="workspace-left-col">
                    {/* Student Details */}
                    <div className="glass-card">
                        <div className="glass-card-header">
                            <User size={18} className="header-icon" />
                            <h2>Student Details (Auto-filled)</h2>
                        </div>
                        <div className="details-grid">
                            <div className="detail-item">
                                <User size={16} className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-lbl">Student Name</span>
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
                                <Briefcase size={16} className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-lbl">Department</span>
                                    <span className="detail-val">{studentInfo?.department || "-"}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <GraduationCap size={16} className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-lbl">Academic Year</span>
                                    <span className="detail-val">{studentInfo?.academicYear || "-"}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <Phone size={16} className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-lbl">Mobile Number</span>
                                    <span className="detail-val">{studentInfo?.mobile_number || "Not Provided"}</span>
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

                    {/* Request Information */}
                    <div className="glass-card">
                        <div className="glass-card-header">
                            <FileText size={18} className="header-icon" />
                            <h2>Request Information</h2>
                        </div>
                        <div className="form-stack-premium">
                            <div className="form-group-premium">
                                <label>Project Title *</label>
                                <input
                                    className="glass-input"
                                    placeholder="Enter your project title"
                                    value={formData.projectTitle}
                                    onChange={e => setFormData({ ...formData, projectTitle: e.target.value })}
                                />
                                {errors.projectTitle && <p className="error-text-premium">{errors.projectTitle}</p>}
                            </div>
                            <div className="form-group-premium">
                                <label>Project Description *</label>
                                <textarea
                                    className="glass-textarea"
                                    placeholder="Briefly describe the objective of this lab access"
                                    value={formData.purpose}
                                    onChange={e => setFormData({ ...formData, purpose: e.target.value })}
                                />
                                {errors.purpose && <p className="error-text-premium">{errors.purpose}</p>}
                            </div>
                            <div className="form-grid-2-premium">
                                <div className="form-group-premium">
                                    <label>Lab Type *</label>
                                    <div className="select-wrapper-premium">
                                        <div
                                            className="dept-selector-glass"
                                            onClick={() => setShowLabDropdown(!showLabDropdown)}
                                        >
                                            <div className="dept-chips-glass">
                                                {!formData.labType ? (
                                                    <span className="placeholder-text-glass">Select Lab</span>
                                                ) : (
                                                    <span className="dept-pill-glass">{formData.labType}</span>
                                                )}
                                            </div>
                                            <ChevronDown size={16} color="#94A3B8" />
                                        </div>
                                        {showLabDropdown && (
                                            <div className="dept-dropdown-glass animate-in" style={{ zIndex: 10 }}>
                                                {labUsage.map((l, i) => (
                                                    <div
                                                        key={i}
                                                        className={`dept-drop-item-glass ${formData.labType === l.name ? 'active' : ''}`}
                                                        onClick={() => {
                                                            setFormData({ ...formData, labType: l.name });
                                                            setShowLabDropdown(false);
                                                        }}
                                                    >
                                                        {l.name}
                                                        {formData.labType === l.name && <CheckCircle size={14} color="#3B82F6" />}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    {errors.labType && <p className="error-text-premium">{errors.labType}</p>}
                                </div>
                                <div className="form-group-premium">
                                    <label>Department *</label>
                                    <div className="select-wrapper-premium">
                                        <div
                                            className="dept-selector-glass"
                                            onClick={() => setShowDeptDropdown(!showDeptDropdown)}
                                        >
                                            <div className="dept-chips-glass">
                                                {formData.departments.length === 0 ? (
                                                    <span className="placeholder-text-glass">Select Departments</span>
                                                ) : (
                                                    <>
                                                        {formData.departments.slice(0, 3).map((dept, i) => (
                                                            <span key={i} className="dept-pill-glass">{dept}</span>
                                                        ))}
                                                        {formData.departments.length > 3 && (
                                                            <span className="dept-more-glass">+{formData.departments.length - 3}</span>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                            <Plus size={16} color="#94A3B8" />
                                        </div>
                                        {showDeptDropdown && (
                                            <div className="dept-dropdown-glass animate-in">
                                                {departmentList.map((dept, i) => (
                                                    <div
                                                        key={i}
                                                        className={`dept-drop-item-glass ${formData.departments.includes(dept) ? 'active' : ''}`}
                                                        onClick={() => toggleDepartment(dept)}
                                                    >
                                                        {dept}
                                                        {formData.departments.includes(dept) && <CheckCircle size={14} color="#3B82F6" />}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    {errors.departments && <p className="error-text-premium">{errors.departments}</p>}
                                </div>
                            </div>
                            <div className="form-grid-2-premium">
                                <div className="form-group-premium">
                                    <div className="datetime-wrapper-glass">
                                        <CustomDateTimePicker
                                            label="Start Date & Time *"
                                            value={formData.startTime}
                                            onChange={v => setFormData({ ...formData, startTime: v, ...(v === null ? { endTime: null } : {}) })}
                                            minTime="08:30"
                                            maxTime="15:30"
                                        />
                                    </div>
                                    <p className="helper-text-premium">Lab operates 8:30 – 15:30</p>
                                    {errors.startTime && <p className="error-text-premium">{errors.startTime}</p>}
                                </div>
                                <div className="form-group-premium">
                                    <div className="datetime-wrapper-glass">
                                        <CustomDateTimePicker
                                            label="End Date & Time *"
                                            value={formData.endTime}
                                            onChange={v => setFormData({ ...formData, endTime: v })}
                                            selectionStart={formData.startTime}
                                            minTime="08:30"
                                            maxTime="15:30"
                                            disabled={!formData.startTime}
                                        />
                                    </div>
                                    {formData.startTime && formData.endTime && (
                                        <p className={`helper-text-premium ${new Date(formData.endTime) < new Date(formData.startTime) ? 'error' : 'success'}`}>
                                            {new Date(formData.endTime) < new Date(formData.startTime) ? "Invalid time range" : `Duration: ${getDurationText(formData.startTime, formData.endTime)}`}
                                        </p>
                                    )}
                                    {errors.endTime && <p className="error-text-premium">{errors.endTime}</p>}
                                </div>
                            </div>

                            {/* Team Members */}
                            <div className="team-section-glass">
                                <div className="team-header-glass">
                                    <label>Team Members (if applicable)</label>
                                    <button type="button" className="btn-add-glass" onClick={handleAddMember}>
                                        <Plus size={14} /> Add Member
                                    </button>
                                </div>
                                <div className="team-grid-glass">
                                    {formData.teamMembers.map((vh, idx) => (
                                        <div key={idx} className="team-member-input-glass">
                                            <input
                                                className="glass-input small"
                                                placeholder={`Member ${idx + 1} VH No`}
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

                            {/* Faculty Guidance */}
                            <div className="form-group-premium">
                                <label>Is this under faculty guidance?</label>
                                <div className="segmented-control-glass">
                                    <button 
                                        type="button" 
                                        className={!formData.hasFacultyMentor ? 'active' : ''} 
                                        onClick={() => setFormData({ ...formData, hasFacultyMentor: false })}
                                    >No</button>
                                    <button 
                                        type="button" 
                                        className={formData.hasFacultyMentor ? 'active' : ''} 
                                        onClick={() => setFormData({ ...formData, hasFacultyMentor: true })}
                                    >Yes</button>
                                </div>
                                {formData.hasFacultyMentor && (
                                    <div className="faculty-input-glass animate-in" style={{marginTop: '16px'}}>
                                        <label>Faculty Name *</label>
                                        <input
                                            className="glass-input"
                                            placeholder="Enter Faculty Name"
                                            value={formData.facultyMentorName}
                                            onChange={e => setFormData({ ...formData, facultyMentorName: e.target.value })}
                                        />
                                        {errors.facultyMentorName && <p className="error-text-premium">{errors.facultyMentorName}</p>}
                                    </div>
                                )}
                            </div>

                            {/* File Upload */}
                            <div className="form-group-premium">
                                <label>Supporting Document (PDF only) *</label>
                                <div className={`upload-zone-glass ${formData.supportingDoc ? 'has-file' : ''}`}>
                                    {formData.supportingDoc ? (
                                        <div className="file-present-glass">
                                            <div className="file-info-glass">
                                                <FileText size={24} color="#3B82F6" />
                                                <span className="file-name-glass">{formData.supportingDoc.name}</span>
                                                <CheckCircle size={16} color="#10B981" />
                                            </div>
                                            <div className="file-actions-glass">
                                                <button type="button" onClick={(e) => {
                                                    e.preventDefault(); e.stopPropagation();
                                                    const fileURL = URL.createObjectURL(formData.supportingDoc);
                                                    setViewingDoc({ name: formData.supportingDoc.name, url: fileURL });
                                                }}>View</button>
                                                <button type="button" onClick={(e) => {
                                                    e.preventDefault(); e.stopPropagation();
                                                    document.getElementById('fileInputPremium').click();
                                                }}>Replace</button>
                                                <button type="button" className="danger" onClick={handleRemoveFile}>Remove</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="upload-prompt-glass" onClick={() => document.getElementById('fileInputPremium').click()}>
                                            <div className="upload-icon-circle"><Upload size={24} color="#3B82F6" /></div>
                                            <p>Drag & drop PDF here or click to upload</p>
                                            <span>Max file size: 10MB • PDF only</span>
                                        </div>
                                    )}
                                    <input
                                        id="fileInputPremium"
                                        type="file"
                                        accept="application/pdf"
                                        onChange={handleFileChange}
                                        style={{ display: 'none' }}
                                    />
                                </div>
                                {errors.supportingDoc && <p className="error-text-premium">{errors.supportingDoc}</p>}
                            </div>

                            {statusMessage && (
                                <div className={`status-banner-glass ${statusMessage.includes('✅') ? 'success' : 'error'}`}>
                                    {statusMessage}
                                </div>
                            )}

                            <button 
                                className="submit-btn-premium" 
                                onClick={handleSubmit}
                                disabled={submitting || (formData.startTime && formData.endTime && new Date(formData.endTime) < new Date(formData.startTime))}
                            >
                                {submitting ? "Submitting Request..." : "Submit Request"}
                                {!submitting && <ChevronDown size={18} style={{transform: 'rotate(-90deg)'}}/>}
                            </button>
                        </div>
                    </div>

                    {/* Rules */}
                    <div className="glass-card rules-card">
                        <div className="glass-card-header">
                            <AlertTriangle size={18} className="header-icon purple" />
                            <h2>Lab Rules & Guidelines</h2>
                        </div>
                        <div className="rules-list-glass">
                            <div className="rule-item-glass">
                                <div className="rule-icon"><FileBadge2 size={16} /></div>
                                <div className="rule-text">
                                    <strong>General Rules</strong>
                                    <span>Carry college ID card. Follow lab timings strictly.</span>
                                </div>
                            </div>
                            <div className="rule-item-glass">
                                <div className="rule-icon"><Monitor size={16} /></div>
                                <div className="rule-text">
                                    <strong>Equipment & Usage</strong>
                                    <span>Maintain equipment safety. Report damages immediately.</span>
                                </div>
                            </div>
                            <div className="rule-item-glass">
                                <div className="rule-icon"><Settings size={16} /></div>
                                <div className="rule-text">
                                    <strong>Prohibited Activities</strong>
                                    <span>No external storage devices. Food & drinks prohibited.</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="workspace-right-col">
                    {/* Live Status Panel */}
                    <div className="glass-panel">
                        <div className="panel-header">
                            <div className="panel-title-row">
                                <h3>Live Lab Status</h3>
                                <div className="pulse-indicator"><div className="pulse-dot green"></div></div>
                            </div>
                            <span className="panel-subtitle"><RefreshCw size={12} className="spinning-icon"/> Auto-refreshing...</span>
                        </div>
                        <div className="status-bars-container">
                            {labUsage.map((lab, i) => {
                                const percent = Math.round((lab.used / lab.total) * 100);
                                const isAvailable = percent < 100;
                                return (
                                    <div key={i} className="lab-status-item-glass">
                                        <div className="lab-status-top">
                                            <span className="lab-status-name">{lab.name}</span>
                                            <span className="lab-status-count">{lab.used} / {lab.total} seats</span>
                                        </div>
                                        <div className="lab-progress-track">
                                            <div className={`lab-progress-fill ${isAvailable ? 'blue' : 'red'}`} style={{width: `${percent}%`}}></div>
                                        </div>
                                        <div className="lab-status-bottom">
                                            <div className="lab-status-label">
                                                <div className={`status-dot-small ${isAvailable ? 'green' : 'red'}`}></div>
                                                <span>{isAvailable ? 'Available' : 'Full'}</span>
                                            </div>
                                            <span className="lab-status-percent">{percent}% Occupied</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Booking Summary */}
                    <div className="glass-panel">
                        <div className="panel-header">
                            <div className="panel-title-row">
                                <h3><CalendarClock size={16} style={{marginRight: '6px'}}/> Booking Summary</h3>
                            </div>
                        </div>
                        <div className="summary-list-glass">
                            <div className="summary-row-glass">
                                <span>Lab Type</span>
                                <strong>{formData.labType || "Not Selected"}</strong>
                            </div>
                            <div className="summary-row-glass">
                                <span>Start Date</span>
                                <strong>{formatSummaryDate(formData.startTime)}</strong>
                            </div>
                            <div className="summary-row-glass">
                                <span>End Date</span>
                                <strong>{formatSummaryDate(formData.endTime)}</strong>
                            </div>
                            <div className="summary-row-glass">
                                <span>Duration</span>
                                <strong className="highlight">{getDurationText(formData.startTime, formData.endTime) || "N/A"}</strong>
                            </div>
                            <div className="summary-row-glass">
                                <span>Department</span>
                                <strong>{formData.departments.length > 0 ? formData.departments.join(", ") : "None"}</strong>
                            </div>
                            <div className="summary-row-glass">
                                <span>Team Size</span>
                                <strong>{formData.teamMembers.filter(m => m.trim() !== "").length} Persons</strong>
                            </div>
                        </div>
                        <div className="summary-footer-glass">
                            {isFormReady() ? (
                                <div className="ready-badge"><CheckCircle size={14}/> Ready to Submit</div>
                            ) : (
                                <div className="incomplete-badge"><AlertTriangle size={14}/> Incomplete Details</div>
                            )}
                        </div>
                    </div>

                    {/* Activity */}
                    <div className="glass-panel">
                        <div className="panel-header">
                            <div className="panel-title-row">
                                <h3><Activity size={16} style={{marginRight: '6px'}}/> Your Lab Activity</h3>
                            </div>
                        </div>
                        <div className="activity-grid-glass">
                            <div className="activity-widget large">
                                <span className="widget-val">{summary?.labStatus?.total_hours || 0}</span>
                                <span className="widget-lbl">Total Hours</span>
                            </div>
                            <div className="activity-widget">
                                <span className="widget-val text-green">{summary?.labStatus?.approved || 0}</span>
                                <span className="widget-lbl">Approved</span>
                            </div>
                            <div className="activity-widget">
                                <span className="widget-val text-yellow">{summary?.labStatus?.pending || 0}</span>
                                <span className="widget-lbl">Pending</span>
                            </div>
                            <div className="activity-widget">
                                <span className="widget-val text-red">{summary?.labStatus?.rejected || 0}</span>
                                <span className="widget-lbl">Rejected</span>
                            </div>
                        </div>
                    </div>

                    {/* Download Approval Button */}
                    {myRequestData && myRequestData.status === "Approved" && (
                        <div className="download-section-glass" style={{ marginTop: '24px' }}>
                            <button className="download-approval-btn" onClick={handleDownloadApprovalLetter}>
                                <FileBadge2 size={18} /> Download Approval Letter
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Document Viewer Modal */}
            {viewingDoc && (
                <div className="modal-overlay-glass" onClick={() => { URL.revokeObjectURL(viewingDoc.url); setViewingDoc(null); }}>
                    <div className="modal-content-glass" onClick={e => e.stopPropagation()}>
                        <div className="modal-header-glass">
                            <h3>{viewingDoc.name}</h3>
                            <button onClick={() => { URL.revokeObjectURL(viewingDoc.url); setViewingDoc(null); }}><X size={18}/></button>
                        </div>
                        <div className="modal-body-glass">
                            <iframe src={`${viewingDoc.url}#toolbar=0`} title="Document Preview" />
                        </div>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{ __html: `
                /* CSS Imports & Font */
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
                
                :root {
                    --bg-main: #081224;
                    --bg-surface: #101B31;
                    --bg-surface-hover: #142445;
                    --border-light: rgba(255,255,255,0.08);
                    --border-focus: #3B82F6;
                    --text-primary: #FFFFFF;
                    --text-secondary: #94A3B8;
                    --text-muted: #64748B;
                    --accent-blue: #3B82F6;
                    --accent-green: #10B981;
                    --accent-red: #EF4444;
                    --accent-yellow: #F59E0B;
                    --accent-purple: #8B5CF6;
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

                /* Header */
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
                .kpi-icon-wrap.purple-glow { background: rgba(139, 92, 246, 0.15); color: #A78BFA; }
                .kpi-data { display: flex; flex-direction: column; }
                .kpi-label { font-size: 12px; color: var(--text-secondary); font-weight: 600; }
                .kpi-val { font-size: 18px; font-weight: 800; color: var(--text-primary); }
                .kpi-divider { width: 1px; background: var(--border-light); }

                /* Main Layout */
                .workspace-main-layout {
                    display: flex;
                    gap: 32px;
                    max-width: 1400px;
                    margin: 0 auto;
                }

                .workspace-left-col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 24px; }
                .workspace-right-col { width: 380px; flex-shrink: 0; display: flex; flex-direction: column; gap: 24px; }

                /* Glass Cards */
                .glass-card, .glass-panel {
                    background: var(--bg-surface);
                    border: 1px solid var(--border-light);
                    border-radius: 20px;
                    padding: 28px;
                    box-shadow: 0 4px 24px rgba(0,0,0,0.2);
                }

                .glass-panel { padding: 24px; }

                .glass-card-header, .panel-header {
                    display: flex; align-items: center; gap: 12px; margin-bottom: 24px;
                }
                .glass-card-header h2 { font-size: 18px; font-weight: 700; margin: 0; color: #FFFFFF !important; }
                .header-icon { color: var(--accent-blue); }
                .header-icon.purple { color: var(--accent-purple); }

                /* Details Grid */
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

                /* Forms */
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
                .glass-select { appearance: none; cursor: pointer; }
                .select-wrapper-premium { position: relative; }
                .select-icon-premium { position: absolute; right: 16px; top: 50%; transform: translateY(-50%); color: var(--text-secondary); pointer-events: none; }

                .error-text-premium { color: var(--accent-red); font-size: 12px; font-weight: 500; margin: 6px 0 0 0; }
                .helper-text-premium { font-size: 12px; color: var(--text-muted); margin: 6px 0 0 0; }
                .helper-text-premium.error { color: var(--accent-red); }
                .helper-text-premium.success { color: var(--accent-green); }

                /* Dept Selector */
                .dept-selector-glass { display: flex; align-items: center; justify-content: space-between; min-height: 50px; cursor: pointer; padding: 8px 16px;}
                .dept-chips-glass { display: flex; flex-wrap: wrap; gap: 8px; }
                .placeholder-text-glass { color: var(--text-muted); }
                .dept-pill-glass { background: rgba(59,130,246,0.15); border: 1px solid rgba(59,130,246,0.3); color: #60A5FA; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
                .dept-more-glass { font-size: 12px; color: var(--text-secondary); font-weight: 600; padding: 4px; }
                .dept-dropdown-glass { position: absolute; top: calc(100% + 8px); left: 0; right: 0; background: var(--bg-surface-hover); border: 1px solid var(--border-light); border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.5); z-index: 100; max-height: 250px; overflow-y: auto; padding: 8px; }
                .dept-drop-item-glass { padding: 12px 16px; border-radius: 8px; font-size: 14px; color: var(--text-secondary); cursor: pointer; display: flex; justify-content: space-between; align-items: center; transition: background 0.2s; }
                .dept-drop-item-glass:hover { background: rgba(255,255,255,0.05); color: var(--text-primary); }
                .dept-drop-item-glass.active { background: rgba(59,130,246,0.1); color: #60A5FA; }

                /* Team Section */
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

                /* Segmented Control */
                .segmented-control-glass { display: flex; background: rgba(0,0,0,0.2); padding: 4px; border-radius: 12px; width: fit-content; border: 1px solid rgba(255,255,255,0.05); }
                .segmented-control-glass button { background: transparent; border: none; color: var(--text-secondary); padding: 8px 32px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
                .segmented-control-glass button.active { background: var(--accent-blue); color: #fff; box-shadow: 0 2px 10px rgba(59,130,246,0.3); }

                /* File Upload */
                .upload-zone-glass { border: 2px dashed rgba(255,255,255,0.15); border-radius: 16px; padding: 40px; text-align: center; transition: all 0.2s; }
                .upload-zone-glass:hover:not(.has-file) { border-color: var(--accent-blue); background: rgba(59,130,246,0.05); cursor: pointer; }
                .upload-prompt-glass { display: flex; flex-direction: column; align-items: center; gap: 12px; }
                .upload-icon-circle { width: 64px; height: 64px; background: rgba(59,130,246,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 8px;}
                .upload-prompt-glass p { color: var(--text-primary); font-size: 15px; font-weight: 500; margin: 0; }
                .upload-prompt-glass span { color: var(--text-muted); font-size: 13px; }
                .file-present-glass { display: flex; flex-direction: column; align-items: center; gap: 20px; }
                .file-info-glass { display: flex; align-items: center; gap: 12px; background: rgba(255,255,255,0.05); padding: 12px 24px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); }
                .file-name-glass { font-size: 14px; font-weight: 600; color: var(--text-primary); max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .file-actions-glass { display: flex; gap: 12px; }
                .file-actions-glass button { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: var(--text-primary); padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
                .file-actions-glass button:hover { background: rgba(255,255,255,0.1); }
                .file-actions-glass button.danger { color: #FCA5A5; border-color: rgba(239,68,68,0.3); background: rgba(239,68,68,0.1); }
                .file-actions-glass button.danger:hover { background: rgba(239,68,68,0.2); }

                /* Submit */
                .submit-btn-premium { width: 100%; padding: 16px; background: linear-gradient(135deg, #3B82F6, #2563EB); border: none; border-radius: 12px; color: white; font-size: 16px; font-weight: 700; cursor: pointer; transition: all 0.2s; display: flex; justify-content: center; align-items: center; gap: 12px; margin-top: 16px; box-shadow: 0 8px 24px rgba(59,130,246,0.3); }
                .submit-btn-premium:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(59,130,246,0.4); }
                .submit-btn-premium:disabled { background: rgba(255,255,255,0.1); color: var(--text-muted); box-shadow: none; cursor: not-allowed; }

                .status-banner-glass { padding: 16px; border-radius: 12px; font-size: 14px; font-weight: 600; text-align: center; margin-top: 16px; }
                .status-banner-glass.success { background: rgba(16,185,129,0.1); color: #34D399; border: 1px solid rgba(16,185,129,0.2); }
                .status-banner-glass.error { background: rgba(239,68,68,0.1); color: #F87171; border: 1px solid rgba(239,68,68,0.2); }

                /* Rules */
                .rules-card { margin-top: 24px; padding: 24px 28px; }
                .rules-list-glass { display: flex; flex-direction: column; gap: 16px; }
                .rule-item-glass { display: flex; align-items: flex-start; gap: 16px; padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.05); }
                .rule-item-glass:last-child { border-bottom: none; padding-bottom: 0; }
                .rule-icon { width: 32px; height: 32px; background: rgba(139,92,246,0.1); color: #A78BFA; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
                .rule-text { display: flex; flex-direction: column; gap: 4px; }
                .rule-text strong { font-size: 14px; color: var(--text-primary); }
                .rule-text span { font-size: 13px; color: var(--text-secondary); line-height: 1.5; }

                /* Right Panel Items */
                .panel-title-row { display: flex; align-items: center; gap: 12px; }
                .panel-title-row h3 { margin: 0; font-size: 16px; font-weight: 700; display: flex; align-items: center; color: #FFFFFF !important; }
                .panel-subtitle { font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 6px; }
                .pulse-indicator { width: 10px; height: 10px; position: relative; }
                .pulse-dot { width: 8px; height: 8px; border-radius: 50%; position: absolute; top: 1px; left: 1px;}
                .pulse-dot.green { background: var(--accent-green); box-shadow: 0 0 10px var(--accent-green); animation: pulse 2s infinite; }
                @keyframes pulse { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.5); } 100% { opacity: 1; transform: scale(1); } }
                @keyframes spin { 100% { transform: rotate(360deg); } }
                .spinning-icon { animation: spin 2s linear infinite; }

                /* Live Status */
                .status-bars-container { display: flex; flex-direction: column; gap: 20px; }
                .lab-status-item-glass { display: flex; flex-direction: column; gap: 8px; }
                .lab-status-top { display: flex; justify-content: space-between; align-items: center; }
                .lab-status-name { font-size: 14px; font-weight: 600; color: var(--text-primary); }
                .lab-status-count { font-size: 12px; color: var(--text-secondary); background: rgba(255,255,255,0.05); padding: 2px 8px; border-radius: 12px;}
                .lab-progress-track { width: 100%; height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; }
                .lab-progress-fill { height: 100%; border-radius: 3px; transition: width 0.5s ease; }
                .lab-progress-fill.blue { background: linear-gradient(90deg, #3B82F6, #60A5FA); box-shadow: 0 0 10px rgba(59,130,246,0.5); }
                .lab-progress-fill.red { background: linear-gradient(90deg, #EF4444, #F87171); box-shadow: 0 0 10px rgba(239,68,68,0.5); }
                .lab-status-bottom { display: flex; justify-content: space-between; align-items: center; }
                .lab-status-label { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; }
                .status-dot-small { width: 6px; height: 6px; border-radius: 50%; }
                .status-dot-small.green { background: var(--accent-green); }
                .status-dot-small.red { background: var(--accent-red); }
                .lab-status-percent { font-size: 12px; color: var(--text-muted); }

                /* Summary List */
                .summary-list-glass { display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px; }
                .summary-row-glass { display: flex; justify-content: space-between; align-items: center; font-size: 13px; padding-bottom: 12px; border-bottom: 1px dashed rgba(255,255,255,0.05); }
                .summary-row-glass:last-child { border-bottom: none; padding-bottom: 0; }
                .summary-row-glass span { color: var(--text-secondary); }
                .summary-row-glass strong { color: var(--text-primary); font-weight: 600; text-align: right; max-width: 60%; }
                .summary-row-glass strong.highlight { color: var(--accent-blue); }
                
                .summary-footer-glass { padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.05); }
                .ready-badge { background: rgba(16,185,129,0.1); color: #34D399; padding: 12px; border-radius: 10px; font-size: 13px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid rgba(16,185,129,0.2); }
                .incomplete-badge { background: rgba(239,68,68,0.1); color: #F87171; padding: 12px; border-radius: 10px; font-size: 13px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid rgba(239,68,68,0.2); }

                /* Activity Grid */
                .activity-grid-glass { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
                .activity-widget { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
                .activity-widget.large { grid-column: span 2; padding: 24px; background: rgba(59,130,246,0.05); border-color: rgba(59,130,246,0.1); }
                .widget-val { font-size: 24px; font-weight: 800; color: var(--text-primary); }
                .activity-widget.large .widget-val { font-size: 36px; color: var(--accent-blue); }
                .widget-lbl { font-size: 12px; color: var(--text-secondary); font-weight: 500; }
                .text-green { color: var(--accent-green); }
                .text-yellow { color: var(--accent-yellow); }
                .text-red { color: var(--accent-red); }

                /* Download Button */
                .download-approval-btn { width: 100%; padding: 16px; background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 16px; color: #34D399; font-size: 15px; font-weight: 700; cursor: pointer; display: flex; justify-content: center; align-items: center; gap: 10px; transition: all 0.2s; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
                .download-approval-btn:hover { background: rgba(16, 185, 129, 0.15); border-color: rgba(16, 185, 129, 0.5); transform: translateY(-2px); box-shadow: 0 8px 20px rgba(16, 185, 129, 0.2); color: #10B981; }

                /* Modals */
                .modal-overlay-glass { position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); display: flex; justify-content: center; align-items: center; z-index: 2000; padding: 20px;}
                .modal-content-glass { background: var(--bg-surface); border: 1px solid var(--border-light); width: 100%; max-width: 1000px; height: 85vh; border-radius: 20px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 25px 50px rgba(0,0,0,0.5); }
                .modal-header-glass { padding: 20px 24px; border-bottom: 1px solid var(--border-light); display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.02); }
                .modal-header-glass h3 { margin: 0; font-size: 16px; color: var(--text-primary); }
                .modal-header-glass button { background: rgba(255,255,255,0.05); border: none; color: var(--text-secondary); width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.2s; }
                .modal-header-glass button:hover { background: rgba(255,255,255,0.1); color: white; }
                .modal-body-glass { flex: 1; padding: 0; background: #E2E8F0; }
                .modal-body-glass iframe { width: 100%; height: 100%; border: none; }

                /* Overrides for generic components if needed */
                .datetime-wrapper-glass input { background: rgba(0,0,0,0.2) !important; border: 1px solid rgba(255,255,255,0.1) !important; color: white !important; }
                .datetime-wrapper-glass input:focus { border-color: var(--accent-blue) !important; box-shadow: 0 0 0 3px rgba(59,130,246,0.15) !important; }
                
                @media (max-width: 1100px) {
                    .workspace-main-layout { flex-direction: column; }
                    .workspace-right-col { width: 100%; }
                    .workspace-kpi-strip { display: none; } /* Hide on small screens to save space */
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

export default LabAccessRequest;
