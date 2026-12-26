import React from 'react';

export default function VisionMission() {
  return (
    <div className="section-container">
      <div className="section-card-wrapper" style={{ position: 'relative', marginTop: '3.5rem', width: 'calc(75% + 4cm)', marginInline: 'auto' }}>
        <div 
          className="section-title-card" 
          style={{
            position: 'absolute',
            top: '-40px',
            left: '0',
            background: 'linear-gradient(90deg, #ff5757 0%, #8c52ff 100%)',
            padding: '10px 32px 30px 32px',
            borderRadius: '16px 16px 0 0',
            color: '#ffffff',
            fontWeight: '800',
            fontSize: '1.35rem',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            zIndex: 1,
            boxShadow: '0 -4px 15px rgba(255, 87, 87, 0.15)'
          }}
        >
          Vision
        </div>
        <div 
          className="objective-gradient-card"
          style={{
            background: 'linear-gradient(90deg, #004aad 0%, #cb6ce6 100%)',
            borderRadius: '25px',
            padding: '2.5rem',
            color: '#ffffff',
            boxShadow: '0 12px 35px rgba(0, 74, 173, 0.15)',
            marginBottom: '3rem',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            position: 'relative',
            overflow: 'hidden',
            animation: 'fadeIn 0.6s ease-out',
            zIndex: 2
          }}
        >
          <div style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '220px',
            height: '220px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            filter: 'blur(20px)',
            pointerEvents: 'none'
          }}></div>
          <p style={{
            fontSize: '1.25rem',
            lineHeight: '1.8',
            fontWeight: '700',
            margin: '0 0 1.5rem 0',
            color: '#ffffff',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
          }}>
            To create a dynamic innovation ecosystem that empowers students, faculty, and the community to think boldly, innovate confidently, and address real-world challenges through hands-on learning and experimentation.
          </p>

          <p style={{
            fontSize: '1.25rem',
            lineHeight: '1.8',
            fontWeight: '700',
            margin: 0,
            color: '#ffffff',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
          }}>
            We envision the IDEA Lab as a catalyst for transformative change, where ideas evolve into impactful solutions that advance society, drive technological innovation, and foster entrepreneurial success.
          </p>
        </div>
      </div>

      <div className="section-card-wrapper" style={{ position: 'relative', marginTop: '4.5rem', width: 'calc(75% + 4cm)', marginInline: 'auto' }}>
        <div 
          className="section-title-card" 
          style={{
            position: 'absolute',
            top: '-40px',
            left: '0',
            background: 'linear-gradient(90deg, #ff5757 0%, #8c52ff 100%)',
            padding: '10px 32px 30px 32px',
            borderRadius: '16px 16px 0 0',
            color: '#ffffff',
            fontWeight: '800',
            fontSize: '1.35rem',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            zIndex: 1,
            boxShadow: '0 -4px 15px rgba(255, 87, 87, 0.15)'
          }}
        >
          Mission
        </div>
        <div 
          className="objective-gradient-card"
          style={{
            background: 'linear-gradient(90deg, #004aad 0%, #cb6ce6 100%)',
            borderRadius: '25px',
            padding: '2.5rem',
            color: '#ffffff',
            boxShadow: '0 12px 35px rgba(0, 74, 173, 0.15)',
            marginBottom: '3rem',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            position: 'relative',
            overflow: 'hidden',
            animation: 'fadeIn 0.8s ease-out',
            zIndex: 2
          }}
        >
          <div style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '220px',
            height: '220px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            filter: 'blur(20px)',
            pointerEvents: 'none'
          }}></div>
          <ul className="mission-list" style={{
            listStyleType: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
            fontWeight: '700',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
          }}>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.25rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '10px', color: '#39ff14', fontSize: '1.25rem', lineHeight: '1' }}>•</span>
              <span>
                <strong style={{ color: '#39ff14' }}>Transform Engineering Education:</strong> Enable future-ready learning through project-based, experiential, and interdisciplinary approaches.
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.25rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '10px', color: '#39ff14', fontSize: '1.25rem', lineHeight: '1' }}>•</span>
              <span>
                <strong style={{ color: '#39ff14' }}>Build 21st Century Skills:</strong> Develop critical thinking, problem-solving, design thinking, teamwork, and communication using modern tools.
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.25rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '10px', color: '#39ff14', fontSize: '1.25rem', lineHeight: '1' }}>•</span>
              <span>
                <strong style={{ color: '#39ff14' }}>Make Students Industry-Ready & Entrepreneurial:</strong> Prepare graduates for top MNC careers and startup ventures with real-world exposure.
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.25rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '10px', color: '#39ff14', fontSize: '1.25rem', lineHeight: '1' }}>•</span>
              <span>
                <strong style={{ color: '#39ff14' }}>Drive Innovation & Hands-on Learning:</strong> Provide state-of-the-art facilities to turn creative ideas into working prototypes and solutions.
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.25rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '10px', color: '#39ff14', fontSize: '1.25rem', lineHeight: '1' }}>•</span>
              <span>
                <strong style={{ color: '#39ff14' }}>Bridge Academia–Industry Gap:</strong> Align education with industry needs through collaboration, research, and practical applications.
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.25rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '10px', color: '#39ff14', fontSize: '1.25rem', lineHeight: '1' }}>•</span>
              <span>
                <strong style={{ color: '#39ff14' }}>Foster Startups, Research & Lifelong Learning:</strong> Support entrepreneurship, R&D, and continuous learning, while empowering society through innovation.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
