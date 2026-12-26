import React, { useState } from 'react';
import { User, Users, Mail, Phone, Lock, Eye, EyeOff, ShieldCheck, Building, Calendar, BookOpen, Key } from 'lucide-react';
import API_BASE_URL from '../config/api';

const StudentRegistrationModal = ({ onClose, onSwitchToLogin }) => {
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        vh_number: '',
        email: '',
        mobile_number: '',
        department_id: '',
        academic_year_id: '',
        semester: '',
        section: '',
        student_type_id: '',
        password: '',
        otp: ''
    });

    const DEPARTMENTS = [
        { id: 1, name: "Computer Science and Engineering" },
        { id: 2, name: "Computer Science and Engineering (AI&ML)" },
        { id: 3, name: "Artificial Intelligence and Data Science" },
        { id: 4, name: "Information Technology" },
        { id: 5, name: "Electronics and Communication Engineering" },
        { id: 6, name: "Civil Engineering" },
        { id: 7, name: "Bio Technology" },
        { id: 8, name: "Mechanical Engineering" },
        { id: 9, name: "Chemical Engineering" }
    ];

    const ACADEMIC_YEARS = [
        { id: 1, label: "1st Year" },
        { id: 2, label: "2nd Year" },
        { id: 3, label: "3rd Year" },
        { id: 4, label: "4th Year" }
    ];

    const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"];

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        
        let processedValue = value;
        if (name === 'name') {
            processedValue = value.toUpperCase();
        } else if (name === 'vh_number') {
            processedValue = value.toUpperCase();
        }

        setFormData(prev => ({ ...prev, [name]: processedValue }));
        setError('');
    };

    const handleSendOTP = async (e) => {
        e.preventDefault();
        
        // Basic validation
        if (!formData.vh_number.startsWith('VH')) {
            setError('VH number must start with "VH" (e.g., VH12345)');
            return;
        }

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
            
            const response = await fetch(`${API_BASE_URL}/api/auth/student_registration.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'send_otp',
                    email: formData.email,
                    vh_number: formData.vh_number
                })
            });

            const result = await response.json();
            
            if (response.ok && result.status === 'success') {
                setSuccess(result.message);
                setStep(2); // Move to OTP step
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
            
            // First verify OTP
            const verifyResponse = await fetch(`${API_BASE_URL}/api/auth/student_registration.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'verify_otp',
                    email: formData.email,
                    otp: formData.otp
                })
            });

            // Read as text first to handle empty responses or 500 errors gracefully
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
                setError(verifyResult.message || 'Invalid OTP');
                setIsLoading(false);
                return;
            }

            // If OTP verified, register
            const registerResponse = await fetch(`${API_BASE_URL}/api/auth/student_registration.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'register',
                    ...formData
                })
            });

            const registerResult = await registerResponse.json();

            if (registerResponse.ok && registerResult.status === 'success') {
                alert('Registration successful! You can now login.');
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

    return (
        <div className="admin-modal-overlay" onClick={onClose}>
            <div className="admin-modal-card dark-theme student-reg-card no-scrollbar" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '850px', maxHeight: '90vh', overflowY: 'auto' }}>
                <button className="modal-close" onClick={onClose}>×</button>
                
                <div className="admin-modal-right-header">
                    <h2 className="admin-modal-title">Student Registration</h2>
                    <p className="admin-modal-subtitle">
                        {step === 1 ? 'Enter your details to register' : 'Verify your email to complete registration'}
                    </p>
                </div>

                {error && <div className="login-error-message" style={{ margin: '10px 0' }}>{error}</div>}
                {success && <div className="login-success-message" style={{ margin: '10px 0', color: '#10b981', backgroundColor: '#10b98120', padding: '10px', borderRadius: '5px' }}>{success}</div>}

                {step === 1 ? (
                    <form onSubmit={handleSendOTP} className="admin-login-form">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div className="admin-form-group">
                                <label className="admin-form-label">Full Name</label>
                                <div className="input-with-icon-wrapper">
                                    <User size={18} className="input-field-icon" />
                                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="ENTER FULL NAME" required />
                                </div>
                            </div>
                            
                            <div className="admin-form-group">
                                <label className="admin-form-label">VH Number</label>
                                <div className="input-with-icon-wrapper">
                                    <User size={18} className="input-field-icon" />
                                    <input type="text" name="vh_number" value={formData.vh_number} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="VH12345" required />
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-form-label">Email Address</label>
                                <div className="input-with-icon-wrapper">
                                    <Mail size={18} className="input-field-icon" />
                                    <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="Enter college email" required />
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-form-label">Mobile Number</label>
                                <div className="input-with-icon-wrapper">
                                    <Phone size={18} className="input-field-icon" />
                                    <input type="text" name="mobile_number" value={formData.mobile_number} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="10-digit number" required />
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-form-label">Department</label>
                                <div className="input-with-icon-wrapper">
                                    <Building size={18} className="input-field-icon" />
                                    <select name="department_id" value={formData.department_id} onChange={handleInputChange} className="admin-form-input with-icon" required>
                                        <option value="">Select Department</option>
                                        {DEPARTMENTS.map(dept => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-form-label">Academic Year</label>
                                <div className="input-with-icon-wrapper">
                                    <Calendar size={18} className="input-field-icon" />
                                    <select name="academic_year_id" value={formData.academic_year_id} onChange={handleInputChange} className="admin-form-input with-icon" required>
                                        <option value="">Select Year</option>
                                        {ACADEMIC_YEARS.map(year => <option key={year.id} value={year.id}>{year.label}</option>)}
                                    </select>
                                </div>
                            </div>
                             <div className="admin-form-group">
                                <label className="admin-form-label">Semester</label>
                                <div className="input-with-icon-wrapper">
                                    <BookOpen size={18} className="input-field-icon" />
                                    <select name="semester" value={formData.semester} onChange={handleInputChange} className="admin-form-input with-icon" required>
                                        <option value="">Select Semester</option>
                                        {SEMESTERS.map(sem => <option key={sem} value={sem}>{sem}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-form-label">Section</label>
                                <div className="input-with-icon-wrapper">
                                    <Building size={18} className="input-field-icon" />
                                    <select name="section" value={formData.section} onChange={handleInputChange} className="admin-form-input with-icon" required>
                                        <option value="">Select Section</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                    </select>
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-form-label">Student Type</label>
                                <div className="input-with-icon-wrapper">
                                    <Users size={18} className="input-field-icon" />
                                    <select name="student_type_id" value={formData.student_type_id} onChange={handleInputChange} className="admin-form-input with-icon" required>
                                        <option value="">Select Student Type</option>
                                        <option value="1">First 30</option>
                                        <option value="2">Last 30</option>
                                        <option value="3">All Students</option>
                                    </select>
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label className="admin-form-label">Password</label>
                                <div className="input-with-icon-wrapper">
                                    <Lock size={18} className="input-field-icon" />
                                    <input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleInputChange} className="admin-form-input with-icon" placeholder="Create password" required />
                                    <button type="button" className="password-toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="admin-modal-actions" style={{ marginTop: '20px', alignItems: 'center' }}>
                            <button type="submit" className="admin-login-submit-button glow-btn" style={{ width: '200px' }} disabled={isLoading}>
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
                            <button type="submit" className="admin-login-submit-button glow-btn" style={{ width: '200px' }} disabled={isLoading}>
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

export default StudentRegistrationModal;
