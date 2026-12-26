/* QuantumBackground.jsx - Student Portal Background Theme */
import React, { useMemo } from "react";
import "./QuantumBackground.css";

const QuantumBackground = () => {
  // Generate random particles for stars
  const stars = useMemo(() => {
    return Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${1 + Math.random() * 2}px`,
      delay: `${Math.random() * 5}s`,
      duration: `${3 + Math.random() * 4}s`
    }));
  }, []);

  return (
    <div className="quantum-bg-container">
      {/* 1. Subtle Animated Gradient Base */}
      <div className="quantum-grid" />

      {/* 2. Floating Gradient Blobs */}
      <div className="quantum-blob blob-blue" />
      <div className="quantum-blob blob-purple" />
      <div className="quantum-blob blob-cyan" />

      {/* 3. Subtle Particle Motion */}
      <div className="stardust-layer">
        {stars.map((star) => (
          <div 
            key={star.id} 
            className="star" 
            style={{ 
              left: star.left, 
              top: star.top, 
              width: star.size, 
              height: star.size, 
              animationDelay: star.delay,
              animationDuration: star.duration
            }} 
          />
        ))}
      </div>
    </div>
  );
};

export default QuantumBackground;
