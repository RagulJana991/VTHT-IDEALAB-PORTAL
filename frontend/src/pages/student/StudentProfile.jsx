import { useState, useEffect } from "react";
import { 
  User, Mail, Phone, MapPin, Calendar, BookOpen, 
  ExternalLink, Github, Linkedin, Globe, FileText, 
  Camera, CheckCircle, AlertCircle, Save, Download
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toPng } from 'html-to-image';
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Skeleton from "../../components/ui/Skeleton";
import API_BASE_URL, { VERIFY_BASE_URL } from "../../config/api";
import aicteLogo from "../../assets/logos/aicte.jpeg";
import ideaLabLogo from "../../assets/logos/idealab.jpeg";
import veltechLogo from "../../assets/logos/veltech.png";

const UPLOAD_BASE_URL = API_BASE_URL.replace('/backend', '/uploads');

function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState(null);
  const [formData, setFormData] = useState({});
  const [uploading, setUploading] = useState(false);
  const [photoTimestamp, setPhotoTimestamp] = useState(Date.now());


  const userType = localStorage.getItem("aicte_user_type") || "INSTITUTIONAL";
  const isFaculty = userType === "FACULTY";
  const studentId = isFaculty ? localStorage.getItem("aicte_faculty_id") : localStorage.getItem("aicte_student_id");

  useEffect(() => {
    fetchProfile();
  }, []);


  const fetchProfile = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/profile/get_profile.php?student_id=${studentId}&user_type=${userType}`);
      const result = await response.json();
      if (result.status === "success") {
        setProfile(result.data);
        setFormData(result.data);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCompletion = () => {
    if (!profile) return 0;
    const fields = [
      'name', 'department', 'roll', 'mobile_number', 'dob', 'section',
      'profile_photo', 'resume_link', 'linkedin_link', 'github_link', 'portfolio_link'
    ];
    const completed = fields.filter(f => profile[f] && profile[f] !== "" && profile[f] !== null);
    return Math.round((completed.length / fields.length) * 100);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/profile/update_profile.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, student_id: studentId, user_type: userType })
      });
      const result = await response.json();
      if (result.status === "success") {
        setMessage({ type: "success", text: "Profile updated successfully!" });
        setEditing(false);
        fetchProfile();
        window.dispatchEvent(new Event('profileUpdated'));
      } else {
        setMessage({ type: "error", text: result.message });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to update profile." });
    } finally {
      setUpdating(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadFormData = new FormData();
    uploadFormData.append('photo', file);
    uploadFormData.append('student_id', studentId);
    uploadFormData.append('user_type', userType);

    setUploading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/profile/upload_photo.php`, {
        method: "POST",
        body: uploadFormData
      });
      const result = await response.json();
      if (result.status === "success") {
        setPhotoTimestamp(Date.now());
        fetchProfile();
        window.dispatchEvent(new Event('profileUpdated'));
        setMessage({ type: "success", text: "Photo uploaded successfully!" });
      } else {
        setMessage({ type: "error", text: result.message });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Upload failed." });
    } finally {
      setUploading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (loading) return <div style={{ padding: "20px" }}><Skeleton style={{ height: "400px" }} /></div>;

  if (!profile) {
    return (
      <div style={{ padding: "40px", textAlign: "center", color: "white" }}>
        <AlertCircle size={48} style={{ color: "#ef4444", marginBottom: "16px" }} />
        <h3>Failed to load profile data</h3>
        <p style={{ color: "#8892b0" }}>There was an error connecting to the server. Please check your internet connection or try again later.</p>
        <Button onClick={() => window.location.reload()} style={{ marginTop: "20px" }}>Retry</Button>
      </div>
    );
  }

  const completion = calculateCompletion();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", paddingBottom: "120px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ fontSize: "28px", fontWeight: "800", color: "#ffffff", margin: 0, letterSpacing: "-0.5px" }}>
          {isFaculty ? "Faculty Profile & Identity" : "Student Profile & Identity"}
        </h2>
        <Button onClick={() => setEditing(!editing)} variant={editing ? "secondary" : "primary"}>
          {editing ? "View Profile" : "Edit Profile"}
        </Button>
      </div>

      {message && (
        <div style={{ 
          padding: "12px 16px", 
          borderRadius: "8px", 
          backgroundColor: message.type === "success" ? "#10b98120" : "#ef444420",
          color: message.type === "success" ? "#10b981" : "#ef4444",
          border: `1px solid ${message.type === "success" ? "#10b981" : "#ef4444"}`,
          display: "flex",
          alignItems: "center",
          gap: "10px"
        }}>
          {message.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          {message.text}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))", gap: "24px" }}>
        
        {/* Left Column: Info & Links */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          
          {/* Profile Completion */}
          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span style={{ fontSize: "14px", fontWeight: "600", color: "#64ffda" }}>Profile Completion</span>
              <span style={{ fontSize: "14px", fontWeight: "700" }}>{completion}%</span>
            </div>
            <div style={{ height: "8px", background: "#1d3557", borderRadius: "4px", overflow: "hidden" }}>
              <div style={{ 
                height: "100%", 
                width: `${completion}%`, 
                background: completion === 100 ? "#10b981" : "#3b82f6",
                transition: "width 0.5s ease"
              }} />
            </div>
            <p style={{ fontSize: "12px", color: "#8892b0", marginTop: "10px" }}>
              {completion < 100 ? "Complete your profile to unlock all features." : "Your profile is fully complete!"}
            </p>
          </Card>

          {/* Profile Photo & Basic Info */}
          <Card>
            <div style={{ display: "flex", gap: "24px", alignItems: "center", marginBottom: "24px" }}>
              <div style={{ position: "relative" }}>
                <img 
                  src={profile.profile_photo ? `${UPLOAD_BASE_URL}/profile_photos/${profile.profile_photo}?t=${photoTimestamp}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=random`} 
                  alt="Profile" 
                  style={{ width: "100px", height: "100px", borderRadius: "50%", objectFit: "cover", border: "3px solid #64ffda" }}
                />
                <label style={{ 
                  position: "absolute", bottom: 0, right: 0, 
                  backgroundColor: "#64ffda", color: "#0a192f", 
                  padding: "6px", borderRadius: "50%", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 2px 5px rgba(0,0,0,0.2)"
                }}>
                  <Camera size={16} />
                  <input type="file" onChange={handlePhotoUpload} style={{ display: "none" }} accept="image/*" />
                </label>
                {uploading && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(10,25,47,0.7)", borderRadius: "50%" }}>⌛</div>}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "24px", fontWeight: "800", color: "#0f172a" }}>{profile.name}</h3>
                <p style={{ margin: "4px 0", color: "#3b82f6", fontWeight: "700", fontSize: "15px" }}>{profile.roll}</p>
                <Badge label={profile.department} type="success" />
              </div>
            </div>

            {!editing ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <DetailItem icon={Mail} label="Email" value={profile.email} />
                <DetailItem icon={Phone} label="Phone" value={profile.mobile_number || "Not added"} />
                <DetailItem icon={BookOpen} label="Academic Year" value={`${profile.academic_year_label || profile.academicYear} (Sem ${profile.semester || 'N/A'})`} />
                <DetailItem icon={Calendar} label="Date of Birth" value={profile.dob || "Not added"} />
                <DetailItem icon={MapPin} label="Section" value={profile.section || "Not added"} />
                <DetailItem icon={Globe} label="College" value="Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College" />
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <InputGroup label="Full Name" name="name" value={formData.name} onChange={handleInputChange} />
                <InputGroup label="Phone Number" name="mobile_number" value={formData.mobile_number} onChange={handleInputChange} />
                <InputGroup label="Date of Birth" name="dob" type="date" value={formData.dob} onChange={handleInputChange} />
                <InputGroup label="Section" name="section" value={formData.section} onChange={handleInputChange} />
                
                <h4 style={{ margin: "10px 0 5px", color: "#8892b0", fontSize: "14px" }}>Professional Links</h4>
                <InputGroup label="Resume URL" name="resume_link" value={formData.resume_link} onChange={handleInputChange} icon={FileText} />
                <InputGroup label="LinkedIn URL" name="linkedin_link" value={formData.linkedin_link} onChange={handleInputChange} icon={Linkedin} />
                <InputGroup label="GitHub URL" name="github_link" value={formData.github_link} onChange={handleInputChange} icon={Github} />
                <InputGroup label="Portfolio URL" name="portfolio_link" value={formData.portfolio_link} onChange={handleInputChange} icon={Globe} />
                
                <Button type="submit" disabled={updating} style={{ marginTop: "10px" }}>
                  {updating ? "Saving..." : "Save Changes"}
                </Button>
              </form>
            )}
          </Card>

          {/* Professional Links View */}
          {!editing && (
            <Card title="Professional & Social Links">
              {(!profile.resume_link && !profile.linkedin_link && !profile.github_link && !profile.portfolio_link) ? (
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0, lineHeight: "1.5", fontStyle: "italic" }}>
                  No professional or social links added yet. Click "Edit Profile" above to add your resume, LinkedIn, GitHub, or portfolio.
                </p>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <SocialButtonItem icon={FileText} label="Resume" url={profile.resume_link} color="#ef4444" />
                  <SocialButtonItem icon={Linkedin} label="LinkedIn" url={profile.linkedin_link} color="#0a66c2" />
                  <SocialButtonItem icon={Github} label="GitHub" url={profile.github_link} color="#24292e" />
                  <SocialButtonItem icon={Globe} label="Portfolio" url={profile.portfolio_link} color="#3b82f6" />
                </div>
              )}
            </Card>
          )}


        </div>

        {/* Right Column: Digital ID Card */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
           <IDCardSection profile={profile} photoTimestamp={photoTimestamp} isFaculty={isFaculty} />
        </div>

      </div>
    </div>
  );
}

/* Sub-components */

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "4px 0" }}>
      <div style={{ color: "#3b82f6", backgroundColor: "#3b82f610", padding: "10px", borderRadius: "10px" }}><Icon size={20} /></div>
      <div>
        <div style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "700", marginBottom: "2px" }}>{label}</div>
        <div style={{ fontSize: "15px", color: "#0f172a", fontWeight: "700" }}>{value}</div>
      </div>
    </div>
  );
}

function InputGroup({ label, name, value, onChange, type = "text", icon: Icon }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={{ fontSize: "12px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</label>
      <div style={{ position: "relative" }}>
        {Icon && <Icon size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />}
        <input 
          type={type} 
          name={name} 
          value={value || ""} 
          onChange={onChange} 
          style={{ 
            width: "100%", 
            backgroundColor: "#f8fafc", 
            border: "1px solid #e2e8f0", 
            borderRadius: "10px", 
            padding: `12px 14px ${Icon ? '12px 38px' : ''}`,
            color: "#1e293b",
            fontSize: "14px",
            fontWeight: "500",
            boxSizing: "border-box",
            outline: "none",
            transition: "all 0.2s"
          }} 
          onFocus={e => e.target.style.borderColor = "#3b82f6"}
          onBlur={e => e.target.style.borderColor = "#e2e8f0"}
        />
      </div>
    </div>
  );
}

function SocialButtonItem({ icon: Icon, label, url, color }) {
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
      <div style={{ 
        display: "flex", alignItems: "center", gap: "10px", 
        padding: "10px", borderRadius: "8px", background: "#112240", 
        border: `1px solid ${color}40`, color: "white",
        transition: "all 0.2s"
      }} onMouseEnter={e => e.currentTarget.style.backgroundColor = `${color}10`} onMouseLeave={e => e.currentTarget.style.backgroundColor = "#112240"}>
        <div style={{ color }}><Icon size={18} /></div>
        <span style={{ fontSize: "13px", fontWeight: "600" }}>{label}</span>
      </div>
    </a>
  );
}

function IDCardSection({ profile, photoTimestamp, isFaculty }) {
  const verifyScript = isFaculty ? "verify-faculty.php" : "verify-student.php";
  const verifyUrl = `${window.location.origin}${VERIFY_BASE_URL}/${verifyScript}?id=${profile.roll}`;

  const downloadCard = () => {
    const node = document.getElementById('student-id-card');
    if (!node) return;
    
    toPng(node, { 
      cacheBust: true,
      pixelRatio: 3, // High quality but stable
      width: node.offsetWidth,
      height: node.offsetHeight,
      backgroundColor: '#0a192f',
      style: {
        transform: 'scale(1)',
        margin: '0',
        borderRadius: '15px'
      }
    })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `ID-CARD-${profile.roll}.png`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Download failed', err);
        window.print(); // Fallback
      });
  };

  return (
    <>
      <style>
        {`
          @media print {
            body * { visibility: hidden; }
            #student-id-card, #student-id-card * { visibility: visible; }
            #student-id-card { 
              position: fixed; 
              left: 50%; 
              top: 40%; 
              transform: translate(-50%, -50%) scale(2);
              border: none !important;
              box-shadow: none !important;
            }
          }
        `}
      </style>
      <Card title={isFaculty ? "Digital Faculty ID Card" : "Digital Student ID Card"}>
        <div id="student-id-card" style={{ 
          width: "100%", 
          maxWidth: "360px", 
          minHeight: "220px", 
          background: "linear-gradient(135deg, #1d3557 0%, #0a192f 100%)",
          borderRadius: "15px",
          padding: "14px 16px",
          position: "relative",
          boxShadow: "0 15px 35px rgba(0,0,0,0.5)",
          border: "1px solid rgba(100, 255, 218, 0.3)",
          margin: "0 auto",
          overflow: "hidden",
          color: "white",
          boxSizing: "border-box"
        }}>
        {/* Card Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
             <img src={veltechLogo} alt="Vel Tech" style={{ height: "22px" }} />
             <img src={aicteLogo} alt="AICTE" style={{ height: "22px", borderRadius: "3px" }} />
             <div style={{ fontSize: "8px", fontWeight: "700", opacity: 0.9, color: "white", lineHeight: "1.1" }}>IDEA LAB<br/>{isFaculty ? "FACULTY IDENTITY" : "STUDENT IDENTITY"}</div>
          </div>
          <div style={{ fontSize: "10px", fontWeight: "700", color: "#64ffda", letterSpacing: "0.5px" }}>OFFICIAL ID</div>
        </div>

        {/* Card Content Row */}
        <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
          {/* Photo */}
          <div style={{ width: "75px", flexShrink: 0, textAlign: "center" }}>
            <img 
              src={profile.profile_photo ? `${UPLOAD_BASE_URL}/profile_photos/${profile.profile_photo}?t=${photoTimestamp}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=random`} 
              style={{ width: "68px", height: "68px", borderRadius: "10px", objectFit: "cover", border: "2px solid #64ffda" }}
            />
            <div style={{ fontSize: "8px", marginTop: "6px", color: "#8892b0", fontWeight: "600" }}>{isFaculty ? `HTS ID: ${profile.roll}` : `VHID: ${profile.roll}`}</div>
          </div>

          {/* Info */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "3px", paddingRight: "50px" }}>
             <div style={{ 
               fontSize: "14px", 
               fontWeight: "800", 
               color: "#64ffda", 
               textTransform: "uppercase",
               letterSpacing: "0.5px",
               lineHeight: "1.2"
             }}>{profile.name}</div>
             
             <div style={{ fontSize: "9.5px", color: "#ccd6f6", fontWeight: "600", lineHeight: "1.2" }}>{profile.school_name || profile.department}</div>
             <div style={{ fontSize: "9px", color: "#8892b0" }}>{localStorage.getItem("aicte_user_type") === "SCHOOL" ? "School Student" : (profile.academic_year_label || profile.academicYear)}</div>
             
             <div style={{ 
                marginTop: "4px",
                paddingTop: "4px",
                borderTop: "1px solid rgba(100, 255, 218, 0.2)",
                fontSize: "7.5px", 
                color: "white", 
                fontWeight: "700", 
                lineHeight: "1.25",
                textTransform: "uppercase",
                letterSpacing: "0.2px",
                opacity: 0.9
             }}>
                {localStorage.getItem("aicte_user_type") === "SCHOOL" ? (profile.school_name || profile.department) : "Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College"}
             </div>
          </div>
        </div>

        {/* QR Code */}
        <div style={{ 
          position: "absolute", 
          bottom: "12px", 
          right: "12px", 
          background: "white", 
          padding: "3px", 
          borderRadius: "6px", 
          boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
          <QRCodeSVG value={verifyUrl} size={42} />
        </div>

        {/* Bottom Bar */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "4px", background: "#64ffda" }} />
      </div>

      <div style={{ marginTop: "24px", display: "flex", gap: "12px", justifyContent: "center" }}>
        <Button variant="secondary" size="sm" onClick={downloadCard}>
          <Download size={14} style={{ marginRight: "6px" }} /> Download ID Card
        </Button>
        <Button variant="secondary" size="sm" onClick={() => window.open(verifyUrl, '_blank')}>
          <ExternalLink size={14} style={{ marginRight: "6px" }} /> Verify Link
        </Button>
      </div>
    </Card>
    </>
  );
}

export default StudentProfile;
