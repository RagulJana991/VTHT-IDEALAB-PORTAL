import React, { useState } from 'react';
import { User, Users, Mail, Phone, Lock, Eye, EyeOff, ShieldCheck, Building, BookOpen, Key, MapPin, Briefcase, GraduationCap, Calendar } from 'lucide-react';
import API_BASE_URL from '../config/api';

const SchoolRegistrationModal = ({ onClose, onSwitchToLogin }) => {
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [userType, setUserType] = useState('STUDENT'); // 'STUDENT' or 'TEACHER'

    const [formData, setFormData] = useState({
        full_name: '',
        gender: 'Male',
        school_name: '',
        roll_no_id: '',
        contact_no: '',
        email: '',
        city: '',
        password: '',
        parent_name: '',
        class_grade: '8th',
        designation: '',
        experience_years: '',
        specialization: '',
        otp: ''
    });

    const GENDERS = ["Male", "Female", "Other"];
    const CLASS_GRADES = [
        { value: "8th", label: "8th Standard" },
        { value: "9th", label: "9th Standard" },
        { value: "10th", label: "10th Standard" },
        { value: "11th", label: "11th Standard" },
        { value: "12th", label: "12th Standard" }
    ];

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        
        let processedValue = value;
        if (name === 'full_name' || name === 'school_name' || name === 'city' || name === 'parent_name') {
            processedValue = value.toUpperCase();
        } else if (name === 'roll_no_id') {
            processedValue = value.toUpperCase();
        }

        setFormData(prev => ({ ...prev, [name]: processedValue }));
        setError('');
    };

    const handleSendOTP = async (e) => {
        e.preventDefault();
        
        const password = formData.password;
        if (password.length < 8) {
            setError('Password must be at least 8 characters long');
            return;
        }
        if (!/[A-Z]/.test(password)) {
            setError('Password must contain at least one uppercase letter');
            return;
        }
        if (!/[a-z]/.test(password)) {
            setError('Password must contain at least one lowercase letter');
            return;
        }
        if (!/[0-9]/.test(password)) {
            setError('Password must contain at least one number');
            return;
        }
        if (!/[^A-Za-z0-9]/.test(password)) {
            setError('Password must contain at least one special character');
            return;
        }

        try {
            setIsLoading(true);
            setError('');
            
            const response = await fetch(`${API_BASE_URL}/api/auth/school_registration.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'send_otp',
                    email: formData.email,
                    roll_no_id: formData.roll_no_id
                })
            });

            const result = await response.json();
            
            if (response.ok && result.status === 'success') {
                setSuccess(result.message);
                setStep(2); // Move to OTP verification step
            } else {
                setError(result.message || 'Failed to send OTP');
            }
        } catch (error) {
            console.error('Send OTP Error:', error);
            setError('Connection error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        
        if (!formData.otp) {
            setError('Please enter the OTP');
            return;
        }

        try {
            setIsLoading(true);
            setError('');
            setSuccess('');
            
            // 1. Verify OTP first
            const verifyResponse = await fetch(`${API_BASE_URL}/api/auth/school_registration.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'verify_otp',
                    email: formData.email,
                    otp: formData.otp
                })
            });

            const textData = await verifyResponse.text();
            let verifyResult;
            try {
                verifyResult = textData ? JSON.parse(textData) : { status: 'error', message: 'Empty response from server' };
            } catch {
                console.error('Server response was not JSON:', textData);
                setError(`Server error (Status ${verifyResponse.status}). Please check backend logs.`);
                setIsLoading(false);
                return;
            }

            if (!verifyResponse.ok || verifyResult.status !== 'success') {
                setError(verifyResult.message || 'Invalid or expired OTP');
                setIsLoading(false);
                return;
            }

            // 2. Perform final Registration
            const registerResponse = await fetch(`${API_BASE_URL}/api/auth/school_registration.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'register',
                    user_type: userType,
                    ...formData
                })
            });

            const registerResult = await registerResponse.json();

            if (registerResponse.ok && registerResult.status === 'success') {
                alert(registerResult.message);
                onSwitchToLogin();
            } else {
                setError(registerResult.message || 'Registration failed');
            }
        } catch (error) {
            console.error('Registration Error:', error);
            setError('Connection error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleRoleToggle = (selectedRole) => {
        setUserType(selectedRole);
        setError('');
        setSuccess('');
    };

    return (
        <div className="admin-modal-overlay" onClick={onClose}>
            <div className="admin-modal-card dark-theme school-reg-card no-scrollbar" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '850px', maxHeight: '90vh', overflowY: 'auto' }}>
                <button className="modal-close" onClick={onClose}>×</button>
                
                <div className="admin-modal-right-header">
                    <h2 className="admin-modal-title school-gradient-text">School Registration</h2>
                    <p className="admin-modal-subtitle">
                        {step === 1 ? 'Enter details to join the AICTE IDEA Lab Ecosystem' : 'Verify your email to complete registration'}
                    </p>
                </div>

                {error && <div className="login-error-message" style={{ margin: '10px 0' }}>{error}</div>}
                {success && <div className="login-success-message" style={{ margin: '10px 0', color: '#10b981', backgroundColor: '#10b98120', padding: '10px', borderRadius: '5px' }}>{success}</div>}

                {step === 1 ? (
                    <form onSubmit={handleSendOTP} className="admin-login-form">
                        
                        {/* Segmented STUDENT / TEACHER toggle */}
                        <div className={`type-toggle ${userType === 'TEACHER' ? 'teacher-active' : ''}`} style={{ marginBottom: '25px', display: 'flex', background: 'rgba(255,255,255,0.05)', padding: '6px', borderRadius: '14px', position: 'relative' }}>
                            <button type="button" className={`toggle-btn ${userType === 'STUDENT' ? 'active' : ''}`} onClick={() => handleRoleToggle('STUDENT')} style={{ flex: 1, padding: '12px', border: 'none', background: 'transparent', color: userType === 'STUDENT' ? '#fff' : 'rgba(255,255,255,0.4)', fontWeight: '600', cursor: 'pointer', zIndex: 2, transition: 'color 0.3s ease' }}>STUDENT</button>
                            <button type="button" className={`toggle-btn ${userType === 'TEACHER' ? 'active' : ''}`} onClick={() => handleRoleToggle('TEACHER')} style={{ flex: 1, padding: '12px', border: 'none', background: 'transparent', color: userType === 'TEACHER' ? '#fff' : 'rgba(255,255,255,0.4)', fontWeight: '600', cursor: 'pointer', zIndex: 2, transition: 'color 0.3s ease' }}>TEACHER</button>
                            <div className="toggle-slider school-gradient-bg" style={{ position: 'absolute', top: '6px', left: '6px', width: 'calc(50% - 6px)', height: 'calc(100% - 12px)', borderRadius: '10px', transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)', zIndex: 1, transform: userType === 'TEACHER' ? 'translateX(100%)' : 'translateX(0)' }}></div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div className="admin-form-group" style={{ gridColumn: 'span 2' }}>
                                <label className="admin-form-label">Full Name</label>
                                <div className="input-with-icon-wrapper">
                                    <User size={18} className="input-field-icon" />
                                    <input type="text" name="full_name" value={formData.full_name} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="ENTER FULL NAME" required />
                                </div>
                            </div>
                            
                            <div className="admin-form-group">
                                <label className="admin-form-label">Gender</label>
                                <div className="input-with-icon-wrapper">
                                    <Users size={18} className="input-field-icon" />
                                    <select name="gender" value={formData.gender} onChange={handleInputChange} className="admin-form-input with-icon" required>
                                        {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-form-label">School Name</label>
                                <div className="input-with-icon-wrapper">
                                    <Building size={18} className="input-field-icon" />
                                    <input type="text" name="school_name" value={formData.school_name} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="ENTER SCHOOL NAME" required />
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-form-label">
                                    {userType === 'STUDENT' ? 'Student ID / Roll No' : 'Teacher ID / Employee No'}
                                </label>
                                <div className="input-with-icon-wrapper">
                                    <User size={18} className="input-field-icon" />
                                    <input type="text" name="roll_no_id" value={formData.roll_no_id} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="ENTER IDENTIFICATION NO" required />
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-form-label">Contact Number</label>
                                <div className="input-with-icon-wrapper">
                                    <Phone size={18} className="input-field-icon" />
                                    <input type="tel" name="contact_no" value={formData.contact_no} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="Mobile number" required />
                                </div>
                            </div>

                            <div className="admin-form-group" style={{ gridColumn: 'span 2' }}>
                                <label className="admin-form-label">Email Address</label>
                                <div className="input-with-icon-wrapper">
                                    <Mail size={18} className="input-field-icon" />
                                    <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="email@example.com" required />
                                </div>
                            </div>

                            {/* Dynamic Student Fields */}
                            {userType === 'STUDENT' && (
                                <>
                                    <div className="admin-form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="admin-form-label">Parent / Guardian Name</label>
                                        <div className="input-with-icon-wrapper">
                                            <User size={18} className="input-field-icon" />
                                            <input type="text" name="parent_name" value={formData.parent_name} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="NAME OF PARENT" required />
                                        </div>
                                    </div>
                                    
                                    <div className="admin-form-group">
                                        <label className="admin-form-label">Class / Grade</label>
                                        <div className="input-with-icon-wrapper">
                                            <GraduationCap size={18} className="input-field-icon" />
                                            <select name="class_grade" value={formData.class_grade} onChange={handleInputChange} className="admin-form-input with-icon" required>
                                                {CLASS_GRADES.map(cg => <option key={cg.value} value={cg.value}>{cg.label}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Dynamic Teacher Fields */}
                            {userType === 'TEACHER' && (
                                <>
                                    <div className="admin-form-group">
                                        <label className="admin-form-label">Designation</label>
                                        <div className="input-with-icon-wrapper">
                                            <Briefcase size={18} className="input-field-icon" />
                                            <input type="text" name="designation" value={formData.designation} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="e.g. Science Teacher" required />
                                        </div>
                                    </div>

                                    <div className="admin-form-group">
                                        <label className="admin-form-label">Experience (Years)</label>
                                        <div className="input-with-icon-wrapper">
                                            <Calendar size={18} className="input-field-icon" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                                            <input type="number" name="experience_years" value={formData.experience_years} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="Total years" required />
                                        </div>
                                    </div>

                                    <div className="admin-form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="admin-form-label">Subject Specialization</label>
                                        <div className="input-with-icon-wrapper">
                                            <BookOpen size={18} className="input-field-icon" />
                                            <input type="text" name="specialization" value={formData.specialization} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="e.g. STEM, Physics, AI" required />
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="admin-form-group">
                                <label className="admin-form-label">City / Location</label>
                                <div className="input-with-icon-wrapper">
                                    <MapPin size={18} className="input-field-icon" />
                                    <input type="text" name="city" value={formData.city} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="e.g. Chennai" required />
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-form-label">Password</label>
                                <div className="input-with-icon-wrapper">
                                    <Lock size={18} className="input-field-icon" />
                                    <input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="Min 8 characters" required />
                                    <button type="button" className="password-toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="admin-modal-actions" style={{ marginTop: '20px', alignItems: 'center' }}>
                            <button type="submit" className="admin-login-submit-button glow-btn school-gradient-bg" style={{ width: '200px' }} disabled={isLoading}>
                                {isLoading ? 'Sending OTP...' : 'Send OTP'}
                            </button>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleRegister} className="admin-login-form">
                        <div className="admin-form-group">
                            <label className="admin-form-label">Enter OTP</label>
                            <p style={{ fontSize: '12px', color: '#8892b0', marginBottom: '10px' }}>OTP sent to {formData.email}</p>
                            <div className="input-with-icon-wrapper">
                                <Key size={18} className="input-field-icon" />
                                <input type="text" name="otp" value={formData.otp} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="Enter 6-digit OTP" required />
                            </div>
                        </div>

                        <div className="admin-modal-actions" style={{ marginTop: '20px', alignItems: 'center' }}>
                            <button type="submit" className="admin-login-submit-button glow-btn school-gradient-bg" style={{ width: '200px' }} disabled={isLoading}>
                                {isLoading ? 'Verifying...' : 'Verify & Register'}
                            </button>
                            <button type="button" onClick={() => setStep(1)} className="admin-login-submit-button" style={{ marginTop: '10px', background: 'transparent', border: '1px solid #3b82f6', color: '#3b82f6', width: '200px' }}>
                                Back to Form
                            </button>
                        </div>
                    </form>
                )}

                <div style={{ textAlign: 'center', marginTop: '16px' }}>
                    <button type="button" onClick={onSwitchToLogin} className="admin-forgot-password-link" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }}>
                        Already have an account? Login
                    </button>
                </div>

                <div className="ssl-protection-indicator" style={{ marginTop: '20px' }}>
                    <ShieldCheck size={14} className="ssl-icon" />
                    <span>Encrypted SSL Secure Connection</span>
                </div>
            </div>
        </div>
    );
};

export default SchoolRegistrationModal;
