import React from 'react';
import kamalanabanImg from '../../assets/forgeneral/Kamalanaban.jpeg';
import raviImg from '../../assets/forgeneral/Ravi.jpeg';
import sureshImg from '../../assets/forgeneral/Suresh.jpeg';
import './Coordinators.css';

export default function Coordinators() {
  return (
    <div className="leadership-section-wrapper">
      {/* SECTION 1: Hero Banner */}
      <div className="leadership-hero">
        <div className="leadership-hero-content">
          <h1 className="leadership-hero-title">AICTE IDEA LAB LEADERSHIP TEAM</h1>
          <p className="leadership-hero-subtitle">Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</p>
        </div>
        <div className="leadership-gold-divider"></div>
      </div>

      <div className="leadership-content-container">
        {/* SECTION 2: Featured Leadership Profile (Chief Mentor) */}
        <div className="leadership-featured-card">
          <div className="featured-image-wrapper">
            <img src={kamalanabanImg} alt="Dr. E. Kamalanaban" className="featured-image" />
          </div>
          <div className="featured-info">
            <div className="featured-header">
              <h2 className="featured-name">Dr. E. Kamalanaban</h2>
              <h3 className="featured-role">Chief Mentor</h3>
              <p className="featured-designation">Principal</p>
            </div>
            <div className="featured-details">
              <div className="featured-statement">
                <span className="statement-icon">❝</span>
                <p>Empowering the next generation of engineers through hands-on innovation, fostering a culture of continuous learning, and building a robust ecosystem for technological advancement.</p>
              </div>
              <ul className="featured-highlights">
                <li>
                  <strong>Academic Excellence:</strong> Driving institutional ranking and quality education.
                </li>
                <li>
                  <strong>Innovation Focus:</strong> Spearheading the AICTE IDEA Lab initiatives for practical learning.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* SECTION 3: Leadership Coordination Team */}
        <div className="leadership-coord-section" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <h3 className="coord-section-title" style={{ alignSelf: 'flex-start', marginBottom: '1rem', marginTop: '2rem' }}>Leadership Coordination Team</h3>

          {/* Card 1: Dr. V. R. Ravi */}
          <div className="leadership-featured-card card-reverse">
            <div className="featured-image-wrapper">
              <img src={raviImg} alt="Dr. V. R. Ravi" className="featured-image" />
            </div>
            <div className="featured-info">
              <div className="featured-header">
                <h2 className="featured-name">Dr. V. R. Ravi</h2>
                <h3 className="featured-role">FACULTY COORDINATOR</h3>
                <p className="featured-designation">Dean Academics</p>
              </div>
              <div className="featured-details">
                <div className="featured-statement">
                  <span className="statement-icon">❝</span>
                  <p>Guiding our academic framework to align with hands-on, practical experiences that shape the innovators of tomorrow.</p>
                </div>
                <ul className="featured-highlights">
                  <li>
                    <strong>Curriculum Integration:</strong> Merging theoretical knowledge with practical IDEA Lab implementations.
                  </li>
                  <li>
                    <strong>Student Success:</strong> Mentoring student projects and driving academic excellence.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Card 2: Dr. R. Suresh */}
          <div className="leadership-featured-card">
            <div className="featured-image-wrapper">
              <img src={sureshImg} alt="Dr. R. Suresh" className="featured-image" />
            </div>
            <div className="featured-info">
              <div className="featured-header">
                <h2 className="featured-name">Dr. R. Suresh</h2>
                <h3 className="featured-role">FACULTY CO-COORDINATOR</h3>
                <p className="featured-designation">Dean SOMC</p>
              </div>
              <div className="featured-details">
                <div className="featured-statement">
                  <span className="statement-icon">❝</span>
                  <p>Fostering interdisciplinary collaboration to ensure our students have the competitive edge required in modern industries.</p>
                </div>
                <ul className="featured-highlights">
                  <li>
                    <strong>Strategic Management:</strong> Overseeing operational efficiency and strategic partnerships.
                  </li>
                  <li>
                    <strong>Innovation Ecosystem:</strong> Cultivating an environment that promotes cross-functional research and development.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
