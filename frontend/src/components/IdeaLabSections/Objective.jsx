import React from 'react';

export default function Objective() {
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
          Objective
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
            To establish a state-of-the-art innovation and prototyping ecosystem at Vel Tech High Tech that transforms ideas into scalable, market-ready solutions.
          </p>

          <p style={{
            fontSize: '1.25rem',
            lineHeight: '1.8',
            fontWeight: '700',
            margin: 0,
            color: '#ffffff',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
          }}>
            With ₹90 lakhs funding from AICTE and ₹110 lakhs from the Management, the IDEA Lab will enable rapid prototyping, foster interdisciplinary collaboration, and support startup incubation, effectively bridging the gap between academia, industry, and real-world impact.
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
          Key Features
        </div>
        <div 
          className="features-gradient-card" 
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
            bottom: '-50px',
            left: '-50px',
            width: '220px',
            height: '220px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            filter: 'blur(20px)',
            pointerEvents: 'none'
          }}></div>

          <ul style={{
            listStyleType: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
            fontWeight: '700',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.25)'
          }}>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.2rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '10px', color: '#39ff14', fontSize: '1.4rem', lineHeight: '1', fontWeight: '800' }}>•</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>
                <strong style={{ color: '#39ff14', fontWeight: '700' }}>Common Facility:</strong> Accessible to students, faculty, and nearby industries
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.2rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '10px', color: '#39ff14', fontSize: '1.4rem', lineHeight: '1', fontWeight: '800' }}>•</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>
                <strong style={{ color: '#39ff14', fontWeight: '700' }}>24/7 Access:</strong> Open at all times to support continuous innovation
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.2rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '10px', color: '#39ff14', fontSize: '1.4rem', lineHeight: '1', fontWeight: '800' }}>•</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>
                <strong style={{ color: '#39ff14', fontWeight: '700' }}>Advanced Resources:</strong> Equipped with 3D printers, drones, AR/VR, IoT kits, AI devices, and more
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.2rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '10px', color: '#39ff14', fontSize: '1.4rem', lineHeight: '1', fontWeight: '800' }}>•</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>
                <strong style={{ color: '#39ff14', fontWeight: '700' }}>Industry Collaboration:</strong> Works with industries for real-world exposure and support
              </span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.2rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '10px', color: '#39ff14', fontSize: '1.4rem', lineHeight: '1', fontWeight: '800' }}>•</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>
                <strong style={{ color: '#39ff14', fontWeight: '700' }}>Advanced Resources:</strong> Equipped with 3D printers, 3D scanner, Drones, AR/VR, IoT kits, AI devices, Laser cutting machine, PCB milling machine and more
              </span>
            </li>
          </ul>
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
          Benefits
        </div>
        <div 
          className="benefits-gradient-card" 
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
            animation: 'fadeIn 1s ease-out',
            zIndex: 2
          }}
        >
          <div style={{
            position: 'absolute',
            top: '-50px',
            left: '-50px',
            width: '220px',
            height: '220px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            filter: 'blur(20px)',
            pointerEvents: 'none'
          }}></div>

          <ul style={{
            listStyleType: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
            fontWeight: '700',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.25)'
          }}>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.15rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '12px', color: '#39ff14', fontWeight: '800', fontSize: '1.25rem', lineHeight: '1', minWidth: '24px' }}>1.</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>IDEA Lab will be open to students & Staff for 24 hours from Monday to Saturday and 9.00 a.m. to 9.00 p.m. on Sundays.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.15rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '12px', color: '#39ff14', fontWeight: '800', fontSize: '1.25rem', lineHeight: '1', minWidth: '24px' }}>2.</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>FDP (3/year), Bootcamp (3/year), Ideation Workshops (3/year), Annual Conference / Symposium (1/year), Technical skill development workshops for school students & Polytechnique students (6/year), School Teachers Awareness Programs (2/year), Open Day for School students(1/year) and Hands on skill training programs (4/year) will be organized by IDEA Lab for the benefits of Faculty, Engineering Students, Polytechnique Students and School Students to inculcate domain specific knowledge, innovative Idea, design and coding skills. The IDEA Lab also allows faculty and students to participate in similar events organized by other IDEA Lab.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.15rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '12px', color: '#39ff14', fontWeight: '800', fontSize: '1.25rem', lineHeight: '1', minWidth: '24px' }}>3.</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>Provide In-Plant Training, Internships (for a period of 1-6 Months) and arrange Industrial Visits to the students.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.15rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '12px', color: '#39ff14', fontWeight: '800', fontSize: '1.25rem', lineHeight: '1', minWidth: '24px' }}>4.</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>The IDEA Lab joint hands with expert from collaborated Industry partners to provide technical support to students towards development of Proof of Concept(POC), development of Functional Prototype, preparation for various innovative idea contests and apply for National & State Level Students Project Grants.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.15rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '12px', color: '#39ff14', fontWeight: '800', fontSize: '1.25rem', lineHeight: '1', minWidth: '24px' }}>5.</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>The IDEA Lab provide adequate quantity of equipment, tools, Embedded development boards (such as Raspberry PI 5, NVIDIA Jetson Nano boards, STM 32 and NXP) and consumables to develop a solution for a problem and transform an Idea in to Prototype development.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.15rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '12px', color: '#39ff14', fontWeight: '800', fontSize: '1.25rem', lineHeight: '1', minWidth: '24px' }}>6.</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>The employability skills of a student will be significantly improved as per the requirements of industry by imparting 21st century skills (like critical thinking, problem solving, design thinking, ideation, collaboration, communication, lifelong learning, Project based Experiential Learning, etc.).</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.15rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '12px', color: '#39ff14', fontWeight: '800', fontSize: '1.25rem', lineHeight: '1', minWidth: '24px' }}>7.</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>IDEA Lab gives students time and space to explore and leverage innovation ecosystems to gain an innovation-driven entrepreneurial advantage, and to build a stronger culture of innovation.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.15rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '12px', color: '#39ff14', fontWeight: '800', fontSize: '1.25rem', lineHeight: '1', minWidth: '24px' }}>8.</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>IDEA Lab support students to generate, develop and commercialize their own innovative ideas through entrepreneurship and/or open innovation.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', fontSize: '1.15rem', lineHeight: '1.6' }}>
              <span style={{ marginRight: '12px', color: '#39ff14', fontWeight: '800', fontSize: '1.25rem', lineHeight: '1', minWidth: '24px' }}>9.</span>
              <span style={{ color: '#ffffff', fontWeight: '600' }}>IDEA Lab will provide conducive learning environments for students to work collaboratively on entrepreneurial, STEM, STEAM, and Design Thinking projects.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
