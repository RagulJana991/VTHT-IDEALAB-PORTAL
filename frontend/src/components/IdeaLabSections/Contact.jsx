import React from 'react';
import { Mail } from 'lucide-react';
import raviImg from '../../assets/forgeneral/Ravi.jpeg';

export default function Contact() {
  return (
    <div className="section-container">
      <h2 className="section-title">Contact Us</h2>

      <div className="contact-details-grid">
        <div className="contact-instagram-card">
          <div className="contact-card-content">
            <h3>Faculty Coordinator</h3>
            <p className="coord-name">Dr. V.R Ravi</p>
            <p className="coord-designation">Dean Academics</p>
            <div className="contact-item">
              <Mail size={18} />
              <span>vtht-idealab@velhightech.com</span>
            </div>
          </div>
          <div className="contact-card-image">
            <img src={raviImg} alt="Dr. V.R Ravi" />
          </div>
        </div>
      </div>
    </div>
  );
}