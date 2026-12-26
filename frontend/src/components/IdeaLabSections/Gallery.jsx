import React from 'react';
import galleryImg from '../../assets/forgeneral/AICTE IDEA LAB GALLERY.jpeg';

export default function Gallery() {
  return (
    <div className="section-container">
      <h2 className="section-title">Gallery</h2>

      <div className="full-gallery-container">
        <img 
          src={galleryImg} 
          alt="AICTE IDEA LAB GALLERY" 
          className="full-gallery-image"
          onError={(e) => {
            e.target.src = "https://picsum.photos/seed/idealab/1200/800";
          }}
        />
      </div>
    </div>
  );
}
