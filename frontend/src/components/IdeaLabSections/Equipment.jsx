import React from 'react';
import page2 from '../../assets/forgeneral/page2.png';
import page3 from '../../assets/forgeneral/page3.png';
import page4 from '../../assets/forgeneral/page4.png';

export default function Equipment() {
  const pages = [
    { src: page2, alt: "Major Equipment Page 1" },
    { src: page3, alt: "Major Equipment Page 2" },
    { src: page4, alt: "Major Equipment Page 3" }
  ];



  return (
    <div className="section-container">
      <h2 className="section-title">Major Equipment & Resources</h2>
      
      <div className="equipment-brochure-container" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', marginTop: '1.5rem' }}>
        {pages.map((page, index) => (
          <div 
            key={index} 
            className="full-gallery-container" 
            style={{ 
              borderRadius: '16px', 
              overflow: 'hidden', 
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.08)',
              border: '1px solid rgba(0, 0, 0, 0.05)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease'
            }}
          >
            <img 
              src={page.src} 
              alt={page.alt} 
              className="full-gallery-image"
              style={{ width: '100%', height: 'auto', display: 'block' }}
              onError={(e) => {
                e.target.src = "https://picsum.photos/seed/equipment/1200/800";
              }}
            />
          </div>
        ))}
      </div>


    </div>
  );
}
