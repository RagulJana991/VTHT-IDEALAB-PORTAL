import React from 'react';
import { useNavigate } from 'react-router-dom';
import veltechLogo from '../assets/logos/veltech.png';
import aicteLogo from '../assets/logos/aicte.jpeg';
import ideaLabLogo from '../assets/logos/idealab.jpeg';
import '../styles/PublicLayout.css';

const PublicHeader = () => {
    const navigate = useNavigate();

    return (
        <div className="header-container">
            <div className="header-left">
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
                    onClick={() => navigate('/login')}
                    className="get-started-btn-pill"
                    title="Get Started"
                >
                    <span className="admin-button-text">Get Started</span>
                </button>
            </div>
        </div>
    );
};

export default PublicHeader;