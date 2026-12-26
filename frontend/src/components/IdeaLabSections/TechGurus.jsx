import React, { useState } from 'react';
import { School, GraduationCap, Mail, Search, Filter } from 'lucide-react';
import './TechGurus.css';

// Tech Gurus Imports
import sivasaravanaImg from '../../assets/forgeneral/Mr.S.Siva Saravana Babu.jpeg';
import parthibanImg from '../../assets/forgeneral/Mr.M.Parthiban.jpeg';
import rajamanickamImg from '../../assets/forgeneral/Dr.S.Rajamanickam.jpeg';

const techGurus = [
  {
    name: "Dr.S. Sivasaravana Babu",
    role: "Assistant Professor",
    dept: "Electronics and Communication Engineering",
    email: "sivasaravanababu@velhightech.com",
    college: "Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College",
    image: sivasaravanaImg,
    expertise: ["Embedded Systems", "IoT", "Innovation"]
  },
  {
    name: "Dr.M. Parthiban",
    role: "Assistant Professor",
    dept: "Electronics and Communication Engineering",
    email: "parthiban.ece@velhightech.com",
    college: "Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College",
    image: parthibanImg,
    expertise: ["Cloud Computing", "AI Mentor", "IoT"]
  },
  {
    name: "Dr. S. Rajamanickam",
    role: "Assistant Professor",
    dept: "Mechanical Engineering",
    email: "rajamanickam@velhightech.com",
    college: "Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College",
    image: rajamanickamImg,
    expertise: ["Research", "Innovation", "Robotics"]
  },
];

export default function TechGurus() {
  return (
    <div className="tech-gurus-wrapper">
      {/* Hero Banner */}
      <div className="tech-gurus-hero">
        <div className="tech-gurus-hero-content">
          <h1 className="tech-gurus-title">TECH GURUS</h1>
          <p className="tech-gurus-subtitle">
            Meet the innovators, researchers, mentors, and technical experts driving innovation within the AICTE IDEA Lab ecosystem.
          </p>
        </div>
        <div className="tech-gurus-gold-divider"></div>
      </div>

      {/* Main Content */}
      <div className="tech-gurus-container">

        {/* Grid */}
        <div className="premium-gurus-grid">
          {techGurus.map((guru, index) => (
            <div key={index} className="premium-guru-card">
              <div className="pg-card-header">
                <div className="pg-image-frame">
                  {guru.image ? (
                    <img src={guru.image} alt={guru.name} className="pg-photo" />
                  ) : (
                    <div className="pg-photo-placeholder"></div>
                  )}
                </div>
              </div>

              <div className="pg-card-body">
                <h3 className="pg-name">{guru.name}</h3>
                <p className="pg-role">{guru.role}</p>

                <div className="pg-details">
                  <div className="pg-detail-item">
                    <GraduationCap size={16} />
                    <span>{guru.dept}</span>
                  </div>
                  <div className="pg-detail-item">
                    <Mail size={16} />
                    <span>{guru.email}</span>
                  </div>
                </div>

                <div className="pg-expertise">
                  {guru.expertise.map((tag, i) => (
                    <span key={i} className="pg-tag">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
