import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../auth/authService';
import ideaLabLogo from '../assets/logos/idealab.jpeg';
import veltechLogo from '../assets/logos/veltech.png';
import aicteLogo from '../assets/logos/aicte.jpeg';
import API_BASE_URL, { VERIFY_BASE_URL } from '../config/api';
import { Linkedin, Twitter, Instagram, Mail, User, Lock, Eye, EyeOff, ShieldCheck, GraduationCap, School, Globe } from 'lucide-react';
import StudentRegistrationModal from '../components/StudentRegistrationModal';
import FacultyRegistrationModal from '../components/FacultyRegistrationModal';
import SchoolRegistrationModal from '../components/SchoolRegistrationModal';
import './Login.css';

// Background Slides
import bg1 from '../assets/backgrounds/bg1.png';
import bg2 from '../assets/backgrounds/bg2.png';
import bg3 from '../assets/backgrounds/bg3.png';
import bg4 from '../assets/backgrounds/bg4.png';
import bg5 from '../assets/backgrounds/bg5.png';

// Additive Manufacturing Lab
import am_printer from '../assets/backgrounds/additive-lab/3d_printer.png';
import am_scanner from '../assets/backgrounds/additive-lab/3d_scanner.png';

// Drone Lab
import drone_assembly from '../assets/backgrounds/drone-lab/drone_assembly.png';
import drone_testing from '../assets/backgrounds/drone-lab/drone_testing.png';

// AR VR Lab
import arvr_developing from '../assets/backgrounds/arvr-lab/ar_vr_developing.png';
import arvr_testing from '../assets/backgrounds/arvr-lab/ar_vr_testing.png';

// AI & IoT Lab
import iot_raspberry from '../assets/backgrounds/iot-lab/raspberry_pi_working.png';
import iot_jetson from '../assets/backgrounds/iot-lab/jetson_nano_developing.png';
import iot_sensors from '../assets/backgrounds/iot-lab/sensor_modules_closeup.png';
import iot_collab from '../assets/backgrounds/iot-lab/iot_collaboration.png';
import iot_programming from '../assets/backgrounds/iot-lab/ai_iot_programming.png';
import ai_edge_comp from '../assets/backgrounds/iot-lab/ai_edge_computing.png';

// Advanced Manufacturing Lab
import adv_cnc from '../assets/backgrounds/advanced-lab/cnc_wood_router_work.png';
import adv_lathe from '../assets/backgrounds/advanced-lab/lathe_milling_work.png';

// Rapid Prototyping Lab
import rp_multimeter from '../assets/backgrounds/rapid-lab/multimeter_work.png';
import rp_milling from '../assets/backgrounds/rapid-lab/pcb_milling_work.png';

// Smart Manufacturing Lab
import smart_laser from '../assets/backgrounds/smart-lab/laser_cutting_work.png';
import smart_robot from '../assets/backgrounds/smart-lab/robot_testing_work.png';

// Smart Computing Lab
import smart_comp_mentor from '../assets/backgrounds/comp-lab/mentor_session.png';
import smart_comp_project from '../assets/backgrounds/comp-lab/project_work.png';

const Login = () => {
    const navigate = useNavigate();
    const [showStudentModal, setShowStudentModal] = useState(false);
    const [showAdminModal, setShowAdminModal] = useState(false);
    const [showSchoolsModal, setShowSchoolsModal] = useState(false);
    const [showPublicModal, setShowPublicModal] = useState(false);
    const [showPasswordSetup, setShowPasswordSetup] = useState(false);
    const [forgotPasswordState, setForgotPasswordState] = useState({
        isOpen: false,
        portalType: 'student', // 'student' | 'faculty' | 'school' | 'admin'
        step: 'request_otp',   // 'request_otp' | 'verify_otp' | 'reset_password'
        idCode: '',
        email: '',
        otp: '',
        password: '',
        confirmPassword: ''
    });
    const [forgotPasswordError, setForgotPasswordError] = useState('');
    const [forgotPasswordSuccess, setForgotPasswordSuccess] = useState('');
    const [showCreateAccountModal, setShowCreateAccountModal] = useState(false);
    const [showStudentRegistrationModal, setShowStudentRegistrationModal] = useState(false);
    const [showFacultyRegistrationModal, setShowFacultyRegistrationModal] = useState(false);
    const [showSchoolRegistrationModal, setShowSchoolRegistrationModal] = useState(false);
    const [showSchoolPasswordSetup, setShowSchoolPasswordSetup] = useState(false);
    const [currentSchoolData, setCurrentSchoolData] = useState(null);
    const [loginRole, setLoginRole] = useState('student');
    const [studentCredentials, setStudentCredentials] = useState({
        username: '',
        password: ''
    });
    const [adminCredentials, setAdminCredentials] = useState({
        hts_id: '',
        password: ''
    });
    const [passwordSetup, setPasswordSetup] = useState({
        newPassword: '',
        confirmPassword: ''
    });
    const [currentStudentData, setCurrentStudentData] = useState(null);
    const [currentAdminData, setCurrentAdminData] = useState(null);
    const [showAdminPasswordSetup, setShowAdminPasswordSetup] = useState(false);
    const [loginError, setLoginError] = useState('');
    const [adminError, setAdminError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [schoolCredentials, setSchoolCredentials] = useState({ id: '', password: '' });
    const [schoolError, setSchoolError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [showAdminPassword, setShowAdminPassword] = useState(false);
    const [showStudentPassword, setShowStudentPassword] = useState(false);
    const [showSchoolPassword, setShowSchoolPassword] = useState(false);

    const slides = [
        { img: bg1, lab: 'IoT Prototyping' },
        { img: bg2, lab: 'Robotics Project' },
        { img: bg3, lab: 'PCB Milling Station' },
        { img: bg4, lab: 'Soldering & Electronics' },
        { img: bg5, lab: 'Smart Computing Lab' },
        { img: am_printer, lab: 'Additive Manufacturing' },
        { img: am_scanner, lab: 'Additive Manufacturing' },
        { img: drone_assembly, lab: 'Drone Lab' },
        { img: drone_testing, lab: 'Drone Lab' },
        { img: arvr_developing, lab: 'AR VR Lab' },
        { img: arvr_testing, lab: 'AR VR Lab' },
        { img: iot_raspberry, lab: 'AI & IoT Lab' },
        { img: iot_jetson, lab: 'AI & IoT Lab' },
        { img: iot_sensors, lab: 'AI & IoT Lab' },
        { img: iot_collab, lab: 'AI & IoT Lab' },
        { img: iot_programming, lab: 'AI & IoT Lab' },
        { img: adv_cnc, lab: 'Advanced Manufacturing' },
        { img: adv_lathe, lab: 'Advanced Manufacturing' },
        { img: rp_multimeter, lab: 'Rapid Prototyping' },
        { img: rp_milling, lab: 'Rapid Prototyping' },
        { img: smart_laser, lab: 'Smart Manufacturing' },
        { img: smart_robot, lab: 'Smart Manufacturing' },
        { img: smart_comp_mentor, lab: 'Smart Computing Lab' },
        { img: smart_comp_project, lab: 'Smart Computing Lab' },
        { img: ai_edge_comp, lab: 'AI Edge Computing Lab' }
    ];

    React.useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);

        // Auto-open modal based on URL parameter
        const params = new URLSearchParams(window.location.search);
        if (params.get('role') === 'school') {
            if (params.get('action') === 'register') {
                setShowSchoolRegistrationModal(true);
            } else {
                setShowSchoolsModal(true);
            }
        }

        return () => clearInterval(timer);
    }, [slides.length]);

    const handleSelect = (role) => {
        authService.setRole(role);
        navigate(`/${role}`);
    };

    const handleStudentLoginClick = () => {
        setShowStudentModal(true);
        setLoginError(''); // Clear any previous errors
    };

    const handleAdminLoginClick = () => {
        setShowAdminModal(true);
        setAdminError('');
    };

    const handleCloseModal = () => {
        setShowStudentModal(false);
        setStudentCredentials({ username: '', password: '' });
        setLoginError('');
    };

    const handleAdminCloseModal = () => {
        setShowAdminModal(false);
        setAdminCredentials({ hts_id: '', password: '' });
        setAdminError('');
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setStudentCredentials(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user starts typing
        if (loginError) {
            setLoginError('');
        }
    };


    const handleStudentLogin = async (e) => {
        e.preventDefault();

        const username = studentCredentials.username.trim().toUpperCase();

        // Check if username starts with "VH" or "HTS"
        if (!username.startsWith('VH') && !username.startsWith('HTS')) {
            setLoginError('Invalid ID! Please enter your VH number (e.g., VH12345) or HTS ID (e.g., HTS12345)');
            return;
        }

        // Check if there's content after the prefix
        const numberPart = username.startsWith('VH') ? username.substring(2).trim() : username.substring(3).trim();
        if (!numberPart) {
            setLoginError('Invalid ID! Please enter a valid format (e.g., VH12345 or HTS12345)');
            return;
        }

        // Check if password is provided
        const password = studentCredentials.password.trim();
        if (!password) {
            setLoginError('Please enter your password');
            return;
        }

        // Verify credentials with backend
        try {
            setIsLoading(true);
            setLoginError('');

            const isFaculty = username.startsWith('HTS');
            const apiEndpoint = isFaculty ? `${API_BASE_URL}/api/auth/verify_faculty.php` : `${API_BASE_URL}/api/auth/verify_student.php`;
            
            const payload = isFaculty ? { username: username, password: password } : { vh_number: username, password: password };

            const response = await fetch(apiEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                // User verified successfully
                console.log('User verified:', result.data);

                // Store user data temporarily
                setCurrentStudentData(result.data);

                // Check if first-time login
                if (result.data.is_first_login) {
                    // Show password setup modal
                    setShowStudentModal(false);
                    setShowPasswordSetup(true);
                } else {
                    // Regular login - store data and proceed
                    if (isFaculty) {
                        localStorage.setItem('aicte_faculty_id', result.data.faculty_id);
                        localStorage.setItem('aicte_faculty_name', result.data.name);
                        localStorage.setItem('aicte_faculty_hts', result.data.hts_id);
                        localStorage.setItem('aicte_faculty_email', result.data.email);
                        localStorage.setItem('aicte_user_type', 'FACULTY');
                        handleSelect('student'); // Faculty shares the student dashboard layout
                    } else {
                        localStorage.setItem('aicte_student_id', result.data.student_id);
                        localStorage.setItem('aicte_student_name', result.data.name);
                        localStorage.setItem('aicte_student_vh', result.data.vh_number);
                        localStorage.setItem('aicte_student_email', result.data.email);
                        localStorage.setItem('aicte_user_type', 'INSTITUTIONAL');
                        handleSelect('student');
                    }
                }
            } else {
                // Show error message from backend
                setLoginError(result.message || 'Login failed. Please try again.');
            }
        } catch (error) {
            console.error('Login error:', error);
            setLoginError('Unable to connect to the server. Please check your internet connection and try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAdminInputChange = (e) => {
        const { name, value } = e.target;
        setAdminCredentials(prev => ({
            ...prev,
            [name]: value
        }));
        if (adminError) setAdminError('');
    };

    const handleAdminLogin = async (e) => {
        e.preventDefault();

        const htsId = adminCredentials.hts_id.trim();
        const password = adminCredentials.password.trim();

        if (!htsId || !password) {
            setAdminError('Please enter both HTS ID and Password');
            return;
        }

        try {
            setIsLoading(true);
            setAdminError('');

            const response = await fetch(`${API_BASE_URL}/api/auth/verify_admin.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    hts_id: htsId,
                    password: password
                })
            });

            // Read as text first to handle empty responses or 500 errors
            const textData = await response.text();
            let result;
            try {
                result = textData ? JSON.parse(textData) : { status: 'error', message: 'Empty response from server' };
            } catch {
                console.error('Server response was not JSON:', textData);
                setAdminError(`Server error (Status ${response.status}). Please check backend logs.`);
                setIsLoading(false);
                return;
            }

            if (response.ok && result.status === 'success') {
                // Admin verified successfully
                setCurrentAdminData(result.data);

                if (result.data.is_first_login) {
                    setShowAdminModal(false);
                    setShowAdminPasswordSetup(true);
                } else {
                    localStorage.setItem('aicte_admin_id', result.data.id);
                    localStorage.setItem('aicte_admin_hts', result.data.hts_id);
                    localStorage.setItem('aicte_admin_email', result.data.email);

                    handleSelect('admin');
                }
            } else {
                setAdminError(result.message || 'Login failed. Please try again.');
            }
        } catch (error) {
            console.error('Admin login error:', error);
            setAdminError('Unable to connect to the server. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAdminPasswordSetup = async (e) => {
        e.preventDefault();

        if (passwordSetup.newPassword !== passwordSetup.confirmPassword) {
            setPasswordError('Passwords do not match');
            return;
        }

        if (passwordSetup.newPassword.length < 6) {
            setPasswordError('Password must be at least 6 characters long');
            return;
        }

        try {
            setIsLoading(true);
            setPasswordError('');

            const response = await fetch(`${API_BASE_URL}/api/auth/set_admin_password.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    admin_id: currentAdminData.id,
                    new_password: passwordSetup.newPassword
                })
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                alert('Password set successfully! You can now login with your new password.');

                // Set stored credentials and navigate
                localStorage.setItem('aicte_admin_id', currentAdminData.id);
                localStorage.setItem('aicte_admin_hts', currentAdminData.hts_id);
                localStorage.setItem('aicte_admin_email', currentAdminData.email);

                setShowAdminPasswordSetup(false);
                handleSelect('admin');
            } else {
                setPasswordError(result.message || 'Failed to set password');
            }
        } catch (error) {
            console.error('Admin password setup error:', error);
            setPasswordError('Unable to connect to the server. Please check your connection.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setForgotPasswordError('');
        setForgotPasswordSuccess('');
        setIsLoading(true);

        try {
            // Automatically detect if it's faculty when type is student/faculty and ID starts with HTS
            let finalPortalType = forgotPasswordState.portalType;
            if (finalPortalType === 'student' && forgotPasswordState.idCode.trim().toUpperCase().startsWith('HTS')) {
                finalPortalType = 'faculty';
            }

            const response = await fetch(`${API_BASE_URL}/api/auth/forgot_password.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'send_otp',
                    portal_type: finalPortalType,
                    id_code: forgotPasswordState.idCode.trim(),
                    email: forgotPasswordState.email.trim()
                })
            });

            const result = await response.json();
            if (response.ok && result.status === 'success') {
                setForgotPasswordState(prev => ({
                    ...prev,
                    portalType: finalPortalType,
                    step: 'verify_otp'
                }));
                setForgotPasswordSuccess(result.message);
            } else {
                setForgotPasswordError(result.message || 'Failed to send OTP.');
            }
        } catch (error) {
            console.error('Send OTP error:', error);
            setForgotPasswordError('Failed to connect to the server. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setForgotPasswordError('');
        setForgotPasswordSuccess('');
        setIsLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/forgot_password.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'verify_otp',
                    email: forgotPasswordState.email.trim(),
                    otp: forgotPasswordState.otp.trim()
                })
            });

            const result = await response.json();
            if (response.ok && result.status === 'success') {
                setForgotPasswordState(prev => ({
                    ...prev,
                    step: 'reset_password'
                }));
                setForgotPasswordSuccess('OTP verified successfully. Please set your new password.');
            } else {
                setForgotPasswordError(result.message || 'Invalid or expired OTP.');
            }
        } catch (error) {
            console.error('Verify OTP error:', error);
            setForgotPasswordError('Failed to connect to the server. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setForgotPasswordError('');
        setForgotPasswordSuccess('');

        const { password, confirmPassword } = forgotPasswordState;
        if (password !== confirmPassword) {
            setForgotPasswordError('Passwords do not match');
            return;
        }

        // Enforce password strength
        if (password.length < 8 || 
            !/[A-Z]/.test(password) || 
            !/[a-z]/.test(password) || 
            !/[0-9]/.test(password) || 
            !/[^A-Za-z0-9]/.test(password)) {
            setForgotPasswordError('Password must be at least 8 characters and contain uppercase, lowercase, numeric, and special characters.');
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/forgot_password.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'reset_password',
                    portal_type: forgotPasswordState.portalType,
                    id_code: forgotPasswordState.idCode.trim(),
                    email: forgotPasswordState.email.trim(),
                    otp: forgotPasswordState.otp.trim(),
                    password: password,
                    confirm_password: confirmPassword
                })
            });

            const result = await response.json();
            if (response.ok && result.status === 'success') {
                setForgotPasswordSuccess(result.message);
                // Clear state after 3 seconds and close modal
                setTimeout(() => {
                    setForgotPasswordState(prev => ({ ...prev, isOpen: false }));
                    // Re-open correct login modal
                    if (forgotPasswordState.portalType === 'school') {
                        setShowSchoolsModal(true);
                    } else if (forgotPasswordState.portalType === 'admin') {
                        setShowAdminModal(true);
                    } else {
                        setShowStudentModal(true);
                    }
                }, 3000);
            } else {
                setForgotPasswordError(result.message || 'Failed to reset password.');
            }
        } catch (error) {
            console.error('Reset password error:', error);
            setForgotPasswordError('Failed to connect to the server. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordSetup = async (e) => {
        e.preventDefault();

        if (passwordSetup.newPassword !== passwordSetup.confirmPassword) {
            setPasswordError('Passwords do not match');
            return;
        }

        if (passwordSetup.newPassword.length < 6) {
            setPasswordError('Password must be at least 6 characters long');
            return;
        }

        try {
            setIsLoading(true);
            setPasswordError('');

            const response = await fetch(`${API_BASE_URL}/api/auth/set_password.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    student_id: currentStudentData.student_id,
                    new_password: passwordSetup.newPassword,
                    confirm_password: passwordSetup.confirmPassword
                })
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                // Password set successfully
                alert('Password set successfully! You can now login with your new password.');

                // Store student data and proceed to dashboard
                localStorage.setItem('aicte_student_id', currentStudentData.student_id);
                localStorage.setItem('aicte_student_name', currentStudentData.name);
                localStorage.setItem('aicte_student_vh', currentStudentData.vh_number);
                localStorage.setItem('aicte_student_email', currentStudentData.email);
                localStorage.setItem('aicte_user_type', 'INSTITUTIONAL');

                setShowPasswordSetup(false);
                handleSelect('student');
            } else {
                setPasswordError(result.message || 'Failed to set password');
            }
        } catch (error) {
            console.error('Password setup error:', error);
            setPasswordError('Unable to connect to the server. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSchoolLogin = async (e) => {
        e.preventDefault();
        const aicteId = schoolCredentials.id.trim();
        const password = schoolCredentials.password.trim();

        if (!aicteId || !password) {
            setSchoolError('Please enter both AICTE ID and Password');
            return;
        }

        try {
            setIsLoading(true);
            setSchoolError('');

            const response = await fetch(`${API_BASE_URL}/api/auth/school_login.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ aicte_id: aicteId, password: password })
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                setCurrentSchoolData(result.data);

                if (result.data.is_first_login) {
                    setShowSchoolsModal(false);
                    setShowSchoolPasswordSetup(true);
                } else {
                    localStorage.setItem('aicte_school_id', result.data.id);
                    localStorage.setItem('aicte_school_aicte_id', result.data.aicte_id);
                    localStorage.setItem('aicte_school_name', result.data.full_name);
                    localStorage.setItem('aicte_school_type', result.data.user_type);
                    
                    // Store in unified student keys for dashboard compatibility
                    localStorage.setItem('aicte_student_id', result.data.id);
                    localStorage.setItem('aicte_student_name', result.data.full_name);
                    localStorage.setItem('aicte_student_vh', result.data.aicte_id);
                    localStorage.setItem('aicte_user_type', 'SCHOOL');

                    authService.setRole(result.data.user_type === 'STUDENT' ? 'school_student' : 'school_teacher');
                    navigate('/student/dashboard');
                }
            } else {
                setSchoolError(result.message || 'Login failed. Please try again.');
            }
        } catch (error) {
            console.error('School login error:', error);
            setSchoolError('Connection error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };



    const handleSchoolPasswordSetup = async (e) => {
        e.preventDefault();

        if (passwordSetup.newPassword !== passwordSetup.confirmPassword) {
            setPasswordError('Passwords do not match');
            return;
        }

        if (passwordSetup.newPassword.length < 8) {
            setPasswordError('Password must be at least 8 characters long');
            return;
        }

        try {
            setIsLoading(true);
            setPasswordError('');

            const response = await fetch(`${API_BASE_URL}/api/auth/set_school_password.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    school_user_id: currentSchoolData.id,
                    new_password: passwordSetup.newPassword,
                    confirm_password: passwordSetup.confirmPassword
                })
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                alert('Password set successfully! You can now login with your new password.');

                localStorage.setItem('aicte_school_id', currentSchoolData.id);
                localStorage.setItem('aicte_school_aicte_id', currentSchoolData.aicte_id);
                localStorage.setItem('aicte_school_name', currentSchoolData.full_name);
                localStorage.setItem('aicte_school_type', currentSchoolData.user_type);
                
                // Store in unified student keys for dashboard compatibility
                localStorage.setItem('aicte_student_id', currentSchoolData.id);
                localStorage.setItem('aicte_student_name', currentSchoolData.full_name);
                localStorage.setItem('aicte_student_vh', currentSchoolData.aicte_id);
                localStorage.setItem('aicte_user_type', 'SCHOOL');

                setShowSchoolPasswordSetup(false);
                authService.setRole(currentSchoolData.user_type === 'STUDENT' ? 'school_student' : 'school_teacher');
                navigate('/student/dashboard');
            } else {
                setPasswordError(result.message || 'Failed to set password');
            }
        } catch (error) {
            console.error('School password setup error:', error);
            setPasswordError('Unable to connect to the server. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };



    return (
        <div className="login-container">

            <div className="header-container">
                <div 
                    className="header-left" 
                    onClick={() => navigate('/')}
                    style={{ cursor: 'pointer' }}
                    title="Back to Home"
                >
                    <img src={aicteLogo} alt="AICTE" className="header-logo" />
                    <img src={ideaLabLogo} alt="AICTE IDEA Lab" className="header-logo" />
                </div>

                <div className="college-info">
                    <div className="college-brand">
                        <img src={veltechLogo} alt="Vel Tech" className="header-logo raw" />
                        <div className="college-text-group">
                            <h2 className="college-name">
                                Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College
                            </h2>
                            <p className="college-details">
                                Approved by AICTE New Delhi | Affiliated to Anna University, Chennai
                            </p>
                            <p className="college-autonomous">
                                <b>An Autonomous Institution</b>
                            </p>
                            <p className="college-address">
                                #60, Avadi - Vel Tech Road, Vel Nagar, Avadi, Chennai, Tamil Nadu, India.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="header-right">
                    <button
                        onClick={handleAdminLoginClick}
                        className="admin-login-button"
                        title="Admin Login"
                    >
                        <span className="admin-button-text">Admin Login</span>
                    </button>
                </div>
            </div>


            <main className="login-main">
                <div className="login-slideshow">
                    {slides.map((slide, index) => (
                        <div
                            key={index}
                            className={`slide ${index === currentSlide ? 'active' : ''}`}
                        >
                            <div 
                                className="slide-blur-bg" 
                                style={{ backgroundImage: `url(${slide.img})` }}
                            ></div>
                            <img
                                src={slide.img}
                                alt={slide.lab}
                                className="slide-image"
                            />
                        </div>
                    ))}
                    <div className="lab-name-container">
                        <div key={currentSlide} className="lab-name-overlay">
                            {slides[currentSlide].lab}
                        </div>
                    </div>
                </div>

                <div className="login-right-section">
                    <div className="login-card">
                        <div className="login-content">
                            <div className="login-header">
                                <div className="title-label-wrapper">
                                    <h1 className="login-title">AICTE <span className="idea-lab-gradient">IDEA Lab</span></h1>
                                    <div className="sparkle-line"></div>
                                </div>
                                <p className="login-subtitle jumping-text">
                                    {"Welcome back. Please select your portal to continue.".split(' ').map((word, wordIndex, words) => {
                                        const prevChars = words.slice(0, wordIndex).join(' ').length + (wordIndex > 0 ? 1 : 0);
                                        const totalLen = words.join(' ').length;
                                        return (
                                            <span key={wordIndex} className="jumping-word">
                                                {word.split('').map((char, charIndex) => (
                                                    <span
                                                        key={charIndex}
                                                        className="jumping-letter"
                                                        style={{
                                                            animationDelay: `${((prevChars + charIndex) * 20) / totalLen}s`
                                                        }}
                                                    >
                                                        {char}
                                                    </span>
                                                ))}
                                                {wordIndex < words.length - 1 && (
                                                    <span className="jumping-letter" style={{ animationDelay: `${((prevChars + word.length) * 20) / totalLen}s` }}>
                                                        &nbsp;
                                                    </span>
                                                )}
                                            </span>
                                        );
                                    })}
                                </p>
                            </div>

                            <div className="login-actions">
                                <div className="login-option">
                                    <button
                                        onClick={handleStudentLoginClick}
                                        className="login-button"
                                    >
                                        <span className="button-inner">
                                            <GraduationCap size={20} style={{ marginRight: '10px' }} />
                                            Institutional Login
                                        </span>
                                    </button>
                                    <p className="button-static-desc"> For Vel Tech High Tech students and faculties</p>
                                </div>

                                <div className="login-option">
                                    <button
                                        onClick={() => setShowSchoolsModal(true)}
                                        className="login-button schools-btn"
                                    >
                                        <span className="button-inner">
                                            <School size={20} style={{ marginRight: '10px' }} />
                                            School Login
                                        </span>
                                    </button>
                                    <p className="button-static-desc">For school students & teachers</p>
                                </div>

                                <div className="login-option">
                                    <button
                                        onClick={() => setShowPublicModal(true)}
                                        className="login-button public-btn"
                                    >
                                        <span className="button-inner">
                                            <Globe size={20} style={{ marginRight: '10px' }} />
                                            Public Access Login
                                        </span>
                                    </button>
                                    <p className="button-static-desc">General access for all</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Student Login Modal */}
            {showStudentModal && (
                <div className="admin-modal-overlay" onClick={handleCloseModal}>
                    <div className="admin-modal-card dark-theme" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={handleCloseModal}>
                            ×
                        </button>
                        <div className="admin-modal-right-header">
                            <h2 className="admin-modal-title">Institutional Login</h2>
                            <p className="admin-modal-subtitle">Enter your credentials to continue</p>
                        </div>

                        {loginError && (
                            <div className="login-error-message">
                                {loginError}
                            </div>
                        )}

                        <form onSubmit={handleStudentLogin} className="admin-login-form">
                            <div className="admin-form-group">
                                <label htmlFor="username" className="admin-form-label">Username / VH Number</label>
                                <div className="input-with-icon-wrapper">
                                    <User size={18} className="input-field-icon" />
                                    <input
                                        type="text"
                                        id="username"
                                        name="username"
                                        value={studentCredentials.username}
                                        onChange={handleInputChange}
                                        className="admin-form-input with-icon"
                                        placeholder="Enter your VH number (e.g., VH12345)"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label htmlFor="password" className="admin-form-label">Password</label>
                                <div className="input-with-icon-wrapper">
                                    <Lock size={18} className="input-field-icon" />
                                    <input
                                        type={showStudentPassword ? "text" : "password"}
                                        id="password"
                                        name="password"
                                        value={studentCredentials.password}
                                        onChange={handleInputChange}
                                        className="admin-form-input with-icon"
                                        placeholder="Enter your password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle-btn"
                                        onClick={() => setShowStudentPassword(!showStudentPassword)}
                                    >
                                        {showStudentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                <div className="admin-forgot-password-container" style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                                    <span
                                        className="admin-forgot-password-link"
                                        onClick={() => {
                                            setShowStudentModal(false);
                                            setShowCreateAccountModal(true);
                                        }}
                                    >
                                        Create Account
                                    </span>
                                    <span
                                        className="admin-forgot-password-link"
                                        onClick={() => {
                                            setShowStudentModal(false);
                                            setForgotPasswordState({
                                                isOpen: true,
                                                portalType: 'student',
                                                step: 'request_otp',
                                                idCode: '',
                                                email: '',
                                                otp: '',
                                                password: '',
                                                confirmPassword: ''
                                            });
                                            setForgotPasswordError('');
                                            setForgotPasswordSuccess('');
                                        }}
                                    >
                                        Forgot Password?
                                    </span>
                                </div>
                            </div>

                            <div className="admin-modal-actions">
                                <button
                                    type="submit"
                                    className="admin-login-submit-button glow-btn"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Verifying...' : 'Login'}
                                </button>
                            </div>

                            <div className="ssl-protection-indicator">
                                <ShieldCheck size={14} className="ssl-icon" />
                                <span>Encrypted SSL Secure Connection</span>
                            </div>
                        </form>
                    </div>
                </div>
            )}


            {/* Password Setup Modal (First-time Login) */}
            {showPasswordSetup && (
                <div className="admin-modal-overlay">
                    <div className="admin-modal-card dark-theme" onClick={(e) => e.stopPropagation()}>
                        <div className="admin-modal-right-header">
                            <h2 className="admin-modal-title">Set Your Password</h2>
                            <p className="admin-modal-subtitle">
                                Welcome! Please create a new password for your account.
                            </p>
                        </div>

                        {passwordError && (
                            <div className="login-error-message">
                                {passwordError}
                            </div>
                        )}

                        <form onSubmit={handlePasswordSetup} className="admin-login-form">
                            <div className="admin-form-group">
                                <label htmlFor="newPassword" className="admin-form-label">New Password</label>
                                <div className="input-with-icon-wrapper">
                                    <Lock size={18} className="input-field-icon" />
                                    <input
                                        type={showStudentPassword ? "text" : "password"}
                                        id="newPassword"
                                        name="newPassword"
                                        value={passwordSetup.newPassword}
                                        onChange={(e) => {
                                            setPasswordSetup(prev => ({ ...prev, newPassword: e.target.value }));
                                            setPasswordError('');
                                        }}
                                        className="admin-form-input with-icon"
                                        placeholder="Enter new password (min 6 characters)"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle-btn"
                                        onClick={() => setShowStudentPassword(!showStudentPassword)}
                                    >
                                        {showStudentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label htmlFor="confirmPassword" className="admin-form-label">Confirm Password</label>
                                <div className="input-with-icon-wrapper">
                                    <Lock size={18} className="input-field-icon" />
                                    <input
                                        type={showStudentPassword ? "text" : "password"}
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        value={passwordSetup.confirmPassword}
                                        onChange={(e) => {
                                            setPasswordSetup(prev => ({ ...prev, confirmPassword: e.target.value }));
                                            setPasswordError('');
                                        }}
                                        className="admin-form-input with-icon"
                                        placeholder="Re-enter your password"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="admin-modal-actions">
                                <button
                                    type="submit"
                                    className="admin-login-submit-button glow-btn"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Setting Password...' : 'Set Password'}
                                </button>
                            </div>

                            <div className="ssl-protection-indicator">
                                <ShieldCheck size={14} className="ssl-icon" />
                                <span>Encrypted SSL Secure Connection</span>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Unified Forgot Password Modal */}
            {forgotPasswordState.isOpen && (
                <div className="admin-modal-overlay" onClick={() => setForgotPasswordState(prev => ({ ...prev, isOpen: false }))}>
                    <div 
                        className={forgotPasswordState.step === 'reset_password' ? "instagram-gradient-card" : "admin-modal-card dark-theme"} 
                        onClick={(e) => e.stopPropagation()}
                    >
                        {forgotPasswordState.step !== 'reset_password' && (
                            <button 
                                className="modal-close" 
                                onClick={() => setForgotPasswordState(prev => ({ ...prev, isOpen: false }))}
                            >
                                ×
                            </button>
                        )}
                        
                        <div className="admin-modal-right-header">
                            <h2 className="admin-modal-title">
                                {forgotPasswordState.step === 'reset_password' ? 'Create New Password' : 'Reset Password'}
                            </h2>
                            <p className="admin-modal-subtitle">
                                {forgotPasswordState.step === 'request_otp' && `Enter your registered credentials to receive an OTP.`}
                                {forgotPasswordState.step === 'verify_otp' && `Enter the 6-digit OTP sent to ${forgotPasswordState.email}.`}
                                {forgotPasswordState.step === 'reset_password' && 'Choose a strong, secure password.'}
                            </p>
                        </div>

                        {forgotPasswordError && (
                            <div className="login-error-message" style={{ marginBottom: '16px' }}>
                                {forgotPasswordError}
                            </div>
                        )}

                        {forgotPasswordSuccess && (
                            <div className="admin-success-message" style={{ marginBottom: '16px', color: '#10b981', backgroundColor: '#10b98115', border: '1px solid #10b981', padding: '10px', borderRadius: '8px', fontSize: '14px' }}>
                                {forgotPasswordSuccess}
                            </div>
                        )}

                        {forgotPasswordState.step === 'request_otp' && (
                            <form onSubmit={handleSendOTP} className="admin-login-form">
                                <div className="admin-form-group">
                                    <label htmlFor="forgot_id" className="admin-form-label">
                                        {forgotPasswordState.portalType === 'school' ? 'AICTE ID' : 
                                         forgotPasswordState.portalType === 'admin' ? 'HTS ID' : 
                                         'VH Number / HTS ID'}
                                    </label>
                                    <div className="input-with-icon-wrapper">
                                        <User size={18} className="input-field-icon" />
                                        <input
                                            type="text"
                                            id="forgot_id"
                                            value={forgotPasswordState.idCode}
                                            onChange={(e) => {
                                                setForgotPasswordState(prev => ({ ...prev, idCode: e.target.value }));
                                                setForgotPasswordError('');
                                            }}
                                            className="admin-form-input with-icon"
                                            placeholder={
                                                forgotPasswordState.portalType === 'school' ? 'e.g. SCH-S-12345' : 
                                                forgotPasswordState.portalType === 'admin' ? 'e.g. HTS00001' : 
                                                'e.g. VH0001 or HTS0001'
                                            }
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="admin-form-group">
                                    <label htmlFor="forgot_email" className="admin-form-label">Email Address</label>
                                    <div className="input-with-icon-wrapper">
                                        <Mail size={18} className="input-field-icon" />
                                        <input
                                            type="email"
                                            id="forgot_email"
                                            value={forgotPasswordState.email}
                                            onChange={(e) => {
                                                setForgotPasswordState(prev => ({ ...prev, email: e.target.value }));
                                                setForgotPasswordError('');
                                            }}
                                            className="admin-form-input with-icon"
                                            placeholder="Enter your registered email"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="admin-modal-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <button
                                        type="submit"
                                        className="admin-login-submit-button glow-btn"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? 'Sending...' : 'Send OTP'}
                                    </button>
                                    
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setForgotPasswordState(prev => ({ ...prev, isOpen: false }));
                                            if (forgotPasswordState.portalType === 'school') setShowSchoolsModal(true);
                                            else if (forgotPasswordState.portalType === 'admin') setShowAdminModal(true);
                                            else setShowStudentModal(true);
                                        }}
                                        className="admin-forgot-password-link"
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', marginTop: '10px' }}
                                    >
                                        Back to Login
                                    </button>
                                </div>
                            </form>
                        )}

                        {forgotPasswordState.step === 'verify_otp' && (
                            <form onSubmit={handleVerifyOTP} className="admin-login-form">
                                <div className="admin-form-group">
                                    <label htmlFor="forgot_otp" className="admin-form-label">Verification OTP</label>
                                    <div className="input-with-icon-wrapper">
                                        <ShieldCheck size={18} className="input-field-icon" />
                                        <input
                                            type="text"
                                            id="forgot_otp"
                                            value={forgotPasswordState.otp}
                                            onChange={(e) => {
                                                setForgotPasswordState(prev => ({ ...prev, otp: e.target.value }));
                                                setForgotPasswordError('');
                                            }}
                                            className="admin-form-input with-icon"
                                            placeholder="Enter 6-digit OTP"
                                            maxLength={6}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="admin-modal-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <button
                                        type="submit"
                                        className="admin-login-submit-button glow-btn"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? 'Verifying...' : 'Verify OTP'}
                                    </button>
                                    
                                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginTop: '10px' }}>
                                        <button
                                            type="button"
                                            onClick={() => setForgotPasswordState(prev => ({ ...prev, step: 'request_otp' }))}
                                            className="admin-forgot-password-link"
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }}
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleSendOTP}
                                            className="admin-forgot-password-link"
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }}
                                        >
                                            Resend OTP
                                        </button>
                                    </div>
                                </div>
                            </form>
                        )}

                        {forgotPasswordState.step === 'reset_password' && (
                            <form onSubmit={handleResetPassword} className="admin-login-form">
                                <div className="admin-form-group">
                                    <label htmlFor="reset_pass" className="admin-form-label">New Password</label>
                                    <div className="input-with-icon-wrapper">
                                        <Lock size={18} className="input-field-icon" />
                                        <input
                                            type="password"
                                            id="reset_pass"
                                            value={forgotPasswordState.password}
                                            onChange={(e) => {
                                                setForgotPasswordState(prev => ({ ...prev, password: e.target.value }));
                                                setForgotPasswordError('');
                                            }}
                                            className="admin-form-input with-icon"
                                            placeholder="Min 8 chars, A-Z, a-z, 0-9, symbol"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="admin-form-group">
                                    <label htmlFor="reset_confirm" className="admin-form-label">Confirm Password</label>
                                    <div className="input-with-icon-wrapper">
                                        <Lock size={18} className="input-field-icon" />
                                        <input
                                            type="password"
                                            id="reset_confirm"
                                            value={forgotPasswordState.confirmPassword}
                                            onChange={(e) => {
                                                setForgotPasswordState(prev => ({ ...prev, confirmPassword: e.target.value }));
                                                setForgotPasswordError('');
                                            }}
                                            className="admin-form-input with-icon"
                                            placeholder="Confirm your new password"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="admin-modal-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <button
                                        type="submit"
                                        className="admin-login-submit-button"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? 'Resetting...' : 'Set Password'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {/* Create Account Modal */}
            {showCreateAccountModal && (
                <div className="admin-modal-overlay" onClick={() => setShowCreateAccountModal(false)}>
                    <div className="admin-modal-card dark-theme" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={() => setShowCreateAccountModal(false)}>
                            ×
                        </button>
                        <div className="admin-modal-right-header">
                            <h2 className="admin-modal-title">Institution Account Registration</h2>
                            <p className="admin-modal-subtitle">
                                Please select your account type to register
                            </p>
                        </div>

                        <div className="admin-login-form" style={{ marginTop: '20px' }}>
                            <div className="login-option">
                                <button
                                    onClick={() => {
                                        setShowCreateAccountModal(false);
                                        setShowStudentRegistrationModal(true);
                                    }}
                                    className="login-button"
                                    style={{ width: '100%', marginBottom: '15px' }}
                                >
                                    <span className="button-inner">Student Account</span>
                                </button>
                            </div>

                            <div className="login-option">
                                <button
                                    onClick={() => {
                                        setShowCreateAccountModal(false);
                                        setShowFacultyRegistrationModal(true);
                                    }}
                                    className="login-button schools-btn"
                                    style={{ width: '100%', marginBottom: '15px' }}
                                >
                                    <span className="button-inner">Faculty Account</span>
                                </button>
                            </div>

                            <div style={{ textAlign: 'center', marginTop: '16px' }}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCreateAccountModal(false);
                                        setShowStudentModal(true);
                                    }}
                                    className="admin-forgot-password-link"
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                    }}
                                >
                                    Back to Login
                                </button>
                            </div>

                            <div className="ssl-protection-indicator" style={{ marginTop: '20px' }}>
                                <ShieldCheck size={14} className="ssl-icon" />
                                <span>Encrypted SSL Secure Connection</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Admin Login Modal */}
            {showAdminModal && (
                <div className="admin-modal-overlay" onClick={handleAdminCloseModal}>
                    <div className="admin-modal-card dark-theme" onClick={(e) => e.stopPropagation()}>
                        
                        <div className="admin-modal-right-header">
                            <h2 className="admin-modal-title">Admin Authentication</h2>
                            <p className="admin-modal-subtitle">Secure access to HTS Dashboard</p>
                        </div>

                        {adminError && (
                            <div className="login-error-message">
                                {adminError}
                            </div>
                        )}

                        <form onSubmit={handleAdminLogin} className="admin-login-form">
                            <div className="admin-form-group">
                                <label htmlFor="hts_id" className="admin-form-label">HTS ID</label>
                                <div className="input-with-icon-wrapper">
                                    <User size={18} className="input-field-icon" />
                                    <input
                                        type="text"
                                        id="hts_id"
                                        name="hts_id"
                                        value={adminCredentials.hts_id}
                                        onChange={handleAdminInputChange}
                                        className="admin-form-input with-icon"
                                        placeholder="Enter your HTS ID"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label htmlFor="admin_password" className="admin-form-label">Password</label>
                                <div className="input-with-icon-wrapper">
                                    <Lock size={18} className="input-field-icon" />
                                    <input
                                        type={showAdminPassword ? "text" : "password"}
                                        id="admin_password"
                                        name="password"
                                        value={adminCredentials.password}
                                        onChange={handleAdminInputChange}
                                        className="admin-form-input with-icon"
                                        placeholder="Enter your password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle-btn"
                                        onClick={() => setShowAdminPassword(!showAdminPassword)}
                                    >
                                        {showAdminPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                <div className="admin-forgot-password-container">
                                    <span
                                        className="admin-forgot-password-link"
                                        onClick={() => {
                                            setShowAdminModal(false);
                                            setForgotPasswordState({
                                                isOpen: true,
                                                portalType: 'admin',
                                                step: 'request_otp',
                                                idCode: '',
                                                email: '',
                                                otp: '',
                                                password: '',
                                                confirmPassword: ''
                                            });
                                            setForgotPasswordError('');
                                            setForgotPasswordSuccess('');
                                        }}
                                    >
                                        Forgot Password?
                                    </span>
                                </div>
                            </div>

                            <div className="admin-modal-actions">
                                <button
                                    type="submit"
                                    className="admin-login-submit-button glow-btn"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Authenticating...' : 'Login'}
                                </button>
                            </div>

                            <div className="ssl-protection-indicator">
                                <ShieldCheck size={14} className="ssl-icon" />
                                <span>Encrypted SSL Secure Connection</span>
                            </div>
                        </form>

                    </div>
                </div>
            )}



            {/* Admin Password Setup Modal */}
            {showAdminPasswordSetup && (
                <div className="admin-modal-overlay">
                    <div className="admin-modal-card dark-theme" onClick={(e) => e.stopPropagation()}>
                        
                        <div className="admin-modal-right-header">
                            <h2 className="admin-modal-title">Set Admin Password</h2>
                            <p className="admin-modal-subtitle">Configure credentials for your admin account</p>
                        </div>

                        {passwordError && (
                            <div className="login-error-message">
                                {passwordError}
                            </div>
                        )}

                        <form onSubmit={handleAdminPasswordSetup} className="admin-login-form">
                            <div className="admin-form-group">
                                <label htmlFor="new_admin_password" className="admin-form-label">New Password</label>
                                <div className="input-with-icon-wrapper">
                                    <Lock size={18} className="input-field-icon" />
                                    <input
                                        type={showAdminPassword ? "text" : "password"}
                                        id="new_admin_password"
                                        name="newPassword"
                                        value={passwordSetup.newPassword}
                                        onChange={(e) => {
                                            setPasswordSetup(prev => ({ ...prev, newPassword: e.target.value }));
                                            setPasswordError('');
                                        }}
                                        className="admin-form-input with-icon"
                                        placeholder="Enter new password (min 6 characters)"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label htmlFor="confirm_admin_password" className="admin-form-label">Confirm Password</label>
                                <div className="input-with-icon-wrapper">
                                    <Lock size={18} className="input-field-icon" />
                                    <input
                                        type={showAdminPassword ? "text" : "password"}
                                        id="confirm_admin_password"
                                        name="confirmPassword"
                                        value={passwordSetup.confirmPassword}
                                        onChange={(e) => {
                                            setPasswordSetup(prev => ({ ...prev, confirmPassword: e.target.value }));
                                            setPasswordError('');
                                        }}
                                        className="admin-form-input with-icon"
                                        placeholder="Re-enter your password"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="admin-modal-actions">
                                <button
                                    type="submit"
                                    className="admin-login-submit-button glow-btn"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Setting Password...' : 'Set Password'}
                                </button>
                            </div>

                            <div className="ssl-protection-indicator">
                                <ShieldCheck size={14} className="ssl-icon" />
                                <span>Encrypted SSL Secure Connection</span>
                            </div>
                        </form>

                    </div>
                </div>
            )}

            {/* Schools Login Modal (Empty) */}
            {showSchoolsModal && (
                <div className="admin-modal-overlay" onClick={() => setShowSchoolsModal(false)}>
                    <div className="admin-modal-card dark-theme" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={() => setShowSchoolsModal(false)}>
                            ×
                        </button>
                        <div className="admin-modal-right-header">
                            <h2 className="admin-modal-title">School Portal</h2>
                            <p className="admin-modal-subtitle">Enter your credentials to access the portal</p>
                        </div>

                        <div className="login-modal-body">
                            {schoolError && (
                                <div className="login-error-message" style={{ marginBottom: '16px' }}>
                                    {schoolError}
                                </div>
                            )}

                            <form onSubmit={handleSchoolLogin} className="admin-login-form">
                                <div className="admin-form-group">
                                    <label htmlFor="school_id" className="admin-form-label">AICTE ID</label>
                                    <div className="input-with-icon-wrapper">
                                        <User size={18} className="input-field-icon" />
                                        <input
                                            type="text"
                                            id="school_id"
                                            className="admin-form-input with-icon"
                                            placeholder="e.g. SCH-S-12345"
                                            value={schoolCredentials.id}
                                            onChange={(e) => setSchoolCredentials(prev => ({ ...prev, id: e.target.value }))}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="admin-form-group">
                                    <label htmlFor="school_password" className="admin-form-label">Password</label>
                                    <div className="input-with-icon-wrapper">
                                        <Lock size={18} className="input-field-icon" />
                                        <input
                                            type={showSchoolPassword ? "text" : "password"}
                                            id="school_password"
                                            className="admin-form-input with-icon"
                                            placeholder="Enter your password"
                                            value={schoolCredentials.password}
                                            onChange={(e) => setSchoolCredentials(prev => ({ ...prev, password: e.target.value }))}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="password-toggle-btn"
                                            onClick={() => setShowSchoolPassword(!showSchoolPassword)}
                                        >
                                            {showSchoolPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    <div className="admin-forgot-password-container" style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                                        <span
                                            className="admin-forgot-password-link"
                                            onClick={() => {
                                                setShowSchoolsModal(false);
                                                setForgotPasswordState({
                                                    isOpen: true,
                                                    portalType: 'school',
                                                    step: 'request_otp',
                                                    idCode: '',
                                                    email: '',
                                                    otp: '',
                                                    password: '',
                                                    confirmPassword: ''
                                                });
                                                setForgotPasswordError('');
                                                setForgotPasswordSuccess('');
                                            }}
                                        >
                                            Forgot Password?
                                        </span>
                                    </div>
                                </div>

                                <div className="admin-modal-actions">
                                    <button
                                        type="submit"
                                        className="admin-login-submit-button glow-btn"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? 'Verifying...' : 'Login'}
                                    </button>
                                </div>
                            </form>

                            <div style={{ padding: '1.25rem 0 0', textAlign: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.08)', marginTop: '20px' }}>
                                <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '14px', marginBottom: '12px' }}>
                                    Don't have an account?
                                </p>
                                <button
                                    className="admin-login-submit-button glow-btn-secondary"
                                    onClick={() => {
                                        setShowSchoolsModal(false);
                                        setShowSchoolRegistrationModal(true);
                                    }}
                                    style={{ width: '100%' }}
                                >
                                    CREATE NEW ACCOUNT
                                </button>
                            </div>

                            <div className="ssl-protection-indicator" style={{ marginTop: '20px' }}>
                                <ShieldCheck size={14} className="ssl-icon" />
                                <span>Encrypted SSL Secure Connection</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Public Access Modal (Empty) */}
            {showPublicModal && (
                <div className="admin-modal-overlay" onClick={() => setShowPublicModal(false)}>
                    <div className="admin-modal-card dark-theme" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={() => setShowPublicModal(false)}>
                            ×
                        </button>
                        <div className="admin-modal-right-header">
                            <h2 className="admin-modal-title">Public Access</h2>
                            <p className="admin-modal-subtitle">Portal access coming soon</p>
                        </div>
                        <div className="empty-modal-placeholder" style={{ padding: '20px 0', textAlign: 'center' }}>
                            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px', lineHeight: '1.6' }}>
                                Public access registration and login will be available soon.
                            </p>
                        </div>
                        <div className="ssl-protection-indicator">
                            <ShieldCheck size={14} className="ssl-icon" />
                            <span>Encrypted SSL Secure Connection</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Student Registration Modal */}
            {showStudentRegistrationModal && (
                <StudentRegistrationModal 
                    onClose={() => setShowStudentRegistrationModal(false)}
                    onSwitchToLogin={() => {
                        setShowStudentRegistrationModal(false);
                        setShowStudentModal(true);
                    }}
                />
            )}

            {/* Faculty Registration Modal */}
            {showFacultyRegistrationModal && (
                <FacultyRegistrationModal 
                    onClose={() => setShowFacultyRegistrationModal(false)}
                    onSwitchToLogin={() => {
                        setShowFacultyRegistrationModal(false);
                        setShowAdminModal(true); // Switch to admin (faculty) login
                    }}
                />
            )}

            {/* School Registration Modal */}
            {showSchoolRegistrationModal && (
                <SchoolRegistrationModal 
                    onClose={() => setShowSchoolRegistrationModal(false)}
                    onSwitchToLogin={() => {
                        setShowSchoolRegistrationModal(false);
                        setShowSchoolsModal(true);
                    }}
                />
            )}

            {/* School Password Setup Modal (First-time Login after reset) */}
            {showSchoolPasswordSetup && (
                <div className="admin-modal-overlay">
                    <div className="admin-modal-card dark-theme" onClick={(e) => e.stopPropagation()}>
                        <div className="admin-modal-right-header">
                            <h2 className="admin-modal-title">Set Your Password</h2>
                            <p className="admin-modal-subtitle">
                                Please configure a custom secure password for your school portal account.
                            </p>
                        </div>

                        {passwordError && (
                            <div className="login-error-message">
                                {passwordError}
                            </div>
                        )}

                        <form onSubmit={handleSchoolPasswordSetup} className="admin-login-form">
                            <div className="admin-form-group">
                                <label htmlFor="new_school_password" className="admin-form-label">New Password</label>
                                <div className="input-with-icon-wrapper">
                                    <Lock size={18} className="input-field-icon" />
                                    <input
                                        type={showSchoolPassword ? "text" : "password"}
                                        id="new_school_password"
                                        name="newPassword"
                                        value={passwordSetup.newPassword}
                                        onChange={(e) => {
                                            setPasswordSetup(prev => ({ ...prev, newPassword: e.target.value }));
                                            setPasswordError('');
                                        }}
                                        className="admin-form-input with-icon"
                                        placeholder="Enter new password (min 8 characters)"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle-btn"
                                        onClick={() => setShowSchoolPassword(!showSchoolPassword)}
                                    >
                                        {showSchoolPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="admin-form-group">
                                <label htmlFor="confirm_school_password" className="admin-form-label">Confirm Password</label>
                                <div className="input-with-icon-wrapper">
                                    <Lock size={18} className="input-field-icon" />
                                    <input
                                        type={showSchoolPassword ? "text" : "password"}
                                        id="confirm_school_password"
                                        name="confirmPassword"
                                        value={passwordSetup.confirmPassword}
                                        onChange={(e) => {
                                            setPasswordSetup(prev => ({ ...prev, confirmPassword: e.target.value }));
                                            setPasswordError('');
                                        }}
                                        className="admin-form-input with-icon"
                                        placeholder="Re-enter your password"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="admin-modal-actions">
                                <button
                                    type="submit"
                                    className="admin-login-submit-button glow-btn"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Setting Password...' : 'Set Password'}
                                </button>
                            </div>

                            <div className="ssl-protection-indicator">
                                <ShieldCheck size={14} className="ssl-icon" />
                                <span>Encrypted SSL Secure Connection</span>
                            </div>
                        </form>
                    </div>
                </div>
            )}



            <footer className="login-footer">
                <div className="footer-content">
                    <div className="social-links">
                        <a href="https://www.linkedin.com/in/vtht-idea-lab-events-41921a3b2" target="_blank" rel="noopener noreferrer" title="LinkedIn"><Linkedin size={20} /></a>
                        <a href="https://www.instagram.com/vel_tech_high_tech_idea_lab" target="_blank" rel="noopener noreferrer" title="vel_tech_high_tech_idea_lab"><Instagram size={20} /></a>
                        <a href="mailto:vtht-idealab@velhightech.com" title="vtht-idealab@velhightech.com"><Mail size={20} /></a>
                    </div>

                    <p className="copyright">
                        &copy; {new Date().getFullYear()} AICTE IDEA Lab - Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College. All rights reserved.
                    </p>

                    <p className="developed-by">
                        Developed and maintained by <span>AICTE IDEA Lab Team</span>
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Login;