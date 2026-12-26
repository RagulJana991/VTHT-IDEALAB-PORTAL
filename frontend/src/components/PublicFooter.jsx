import React from 'react';
import { Linkedin, Twitter, Instagram, Mail } from 'lucide-react';
import '../styles/PublicLayout.css';

const PublicFooter = () => {
    return (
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
    );
};

export default PublicFooter;