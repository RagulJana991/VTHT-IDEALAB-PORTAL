import React, { useState } from 'react';
import { User, Mail, Phone, Lock, Eye, EyeOff, ShieldCheck, Building, Key } from 'lucide-react';
import API_BASE_URL from '../config/api';

const FacultyRegistrationModal = ({ onClose, onSwitchToLogin }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        hts_id: '',
        mobile_number: '',
        department_id: '',
        password: '',
        confirm_password: ''
    });
    
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

    const handleInputChange = (e) => {
        let { name, value } = e.target;
        
        // Uppercase enforcement for specific fields
        if (name === 'hts_id') {
            value = value.toUpperCase();
        }
        if (name === 'name') {
            value = value.toUpperCase();
        }

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSendOTP = async (e) => {
        e.preventDefault();
        
        if (formData.password !== formData.confirm_password) {
            setError('Passwords do not match');
            return;
        }

        if (!formData.hts_id.startsWith('HTS')) {
            setError('HTS ID must start with HTS');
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

        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/faculty_registration.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'send_otp',
                    email: formData.email,
                    hts_id: formData.hts_id
                })
            });

            const data = await response.json();
            
            if (data.status === 'success') {
                setStep(2);
                if (data.is_dev) {
                    alert(`DEV MODE OTP: ${data.debug_otp}`);
                }
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to connect to server');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyAndRegister = async (e) => {
        e.preventDefault();
        
        if (otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // First verify OTP
            const otpResponse = await fetch(`${API_BASE_URL}/api/auth/faculty_registration.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'verify_otp',
                    email: formData.email,
                    otp: otp
                })
            });

            const otpData = await otpResponse.json();

            if (otpData.status !== 'success') {
                setError(otpData.message);
                setLoading(false);
                return;
            }

            // If OTP verified, proceed with registration
            const regResponse = await fetch(`${API_BASE_URL}/api/auth/faculty_registration.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'register',
                    ...formData
                })
            });

            const regData = await regResponse.json();

            if (regData.status === 'success') {
                alert('Faculty Registration Successful! You can now login.');
                onSwitchToLogin();
            } else {
                setError(regData.message);
            }
        } catch (err) {
            setError('Failed to complete registration');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-modal-overlay" onClick={onClose}>
            <div className="admin-modal-card dark-theme faculty-reg-card no-scrollbar" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '850px', maxHeight: '90vh', overflowY: 'auto' }}>
                <button className="modal-close" onClick={onClose}>×</button>
                
                <div className="admin-modal-right-header">
                    <h2 className="admin-modal-title">Faculty Account Creation</h2>
                    <p className="admin-modal-subtitle">
                        {step === 1 ? 'Enter your details to register as faculty' : 'Verify your email to complete registration'}
                    </p>
                </div>

                {error && (
                    <div className="login-error-message">
                        {error}
                    </div>
                )}

                {step === 1 ? (
                    <form onSubmit={handleSendOTP} className="admin-login-form" style={{ marginTop: '20px' }}>
                        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            {/* Left Column */}
                            <div className="form-column" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                <div className="admin-form-group">
                                    <label className="admin-form-label">Full Name</label>
                                    <div className="input-with-icon-wrapper">
                                        <User size={18} className="input-field-icon" />
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            placeholder="Full Name"
                                            className="admin-form-input with-icon"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="admin-form-group">
                                    <label className="admin-form-label">HTS ID</label>
                                    <div className="input-with-icon-wrapper">
                                        <Key size={18} className="input-field-icon" />
                                        <input
                                            type="text"
                                            name="hts_id"
                                            value={formData.hts_id}
                                            onChange={handleInputChange}
                                            placeholder="HTS ID (e.g. HTS1234)"
                                            className="admin-form-input with-icon"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="admin-form-group">
                                    <label className="admin-form-label">Email Address</label>
                                    <div className="input-with-icon-wrapper">
                                        <Mail size={18} className="input-field-icon" />
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            placeholder="Email Address"
                                            className="admin-form-input with-icon"
                                            required
                                        />
                                    </div>
                                </div>
                                
                                <div className="admin-form-group">
                                    <label className="admin-form-label">Mobile Number</label>
                                    <div className="input-with-icon-wrapper">
                                        <Phone size={18} className="input-field-icon" />
                                        <input
                                            type="tel"
                                            name="mobile_number"
                                            value={formData.mobile_number}
                                            onChange={handleInputChange}
                                            placeholder="Mobile Number"
                                            className="admin-form-input with-icon"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="form-column" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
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
                                    <label className="admin-form-label">Create Password</label>
                                    <div className="input-with-icon-wrapper">
                                        <Lock size={18} className="input-field-icon" />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleInputChange}
                                            placeholder="Create Password"
                                            className="admin-form-input with-icon"
                                            required
                                        />
                                        <button 
                                            type="button" 
                                            className="password-toggle-btn"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="admin-form-group">
                                    <label className="admin-form-label">Confirm Password</label>
                                    <div className="input-with-icon-wrapper">
                                        <Lock size={18} className="input-field-icon" />
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            name="confirm_password"
                                            value={formData.confirm_password}
                                            onChange={handleInputChange}
                                            placeholder="Confirm Password"
                                            className="admin-form-input with-icon"
                                            required
                                        />
                                        <button 
                                            type="button" 
                                            className="password-toggle-btn"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        >
                                            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="admin-modal-actions" style={{ marginTop: '25px', alignItems: 'center' }}>
                            <button type="submit" className="admin-login-submit-button" style={{ width: '200px' }} disabled={loading}>
                                {loading ? 'Sending OTP...' : 'Send OTP'}
                            </button>
                            <button type="button" onClick={onSwitchToLogin} className="admin-cancel-button" style={{ width: '200px' }}>
                                Back to Login
                            </button>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyAndRegister} className="admin-login-form" style={{ marginTop: '20px' }}>
                        <div className="admin-form-group">
                            <label className="admin-form-label">Enter OTP</label>
                            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginTop: '0', marginBottom: '10px' }}>
                                OTP sent to {formData.email}
                            </p>
                            <div className="input-with-icon-wrapper">
                                <Key size={18} className="input-field-icon" />
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="000000"
                                    className="admin-form-input with-icon"
                                    style={{ letterSpacing: '8px', fontSize: '18px', textAlign: 'center', paddingLeft: '14px' }}
                                    required
                                />
                            </div>
                        </div>

                        <div className="admin-modal-actions" style={{ alignItems: 'center' }}>
                            <button type="submit" className="admin-login-submit-button" style={{ width: '200px' }} disabled={loading}>
                                {loading ? 'Verifying...' : 'Verify & Register'}
                            </button>
                            <button type="button" onClick={() => setStep(1)} className="admin-cancel-button" style={{ width: '200px' }}>
                                Back to Form
                            </button>
                        </div>
                    </form>
                )}

                <div className="ssl-protection-indicator" style={{ marginTop: '25px' }}>
                    <ShieldCheck size={14} className="ssl-icon" />
                    <span>Encrypted SSL Secure Connection</span>
                </div>
            </div>
        </div>
    );
};

export default FacultyRegistrationModal;
