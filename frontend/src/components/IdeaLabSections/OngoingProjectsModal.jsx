import React, { useState, useEffect, useRef } from 'react';
import { 
  FolderGit2, 
  Search, 
  X, 
  Users, 
  Cpu, 
  PlaneTakeoff, 
  Wifi, 
  Printer, 
  Brain, 
  CircuitBoard, 
  Zap, 
  Flame, 
  Layers,
  Sparkles,
  Info,
  Shield,
  Bot,
  Radio,
  Eye,
  Gauge,
  Activity,
  Database,
  Lightbulb,
  Workflow,
  Glasses,
  Atom,
  Server,
  FileCode,
  Hand,
  Recycle,
  Play,
  Volume2,
  VolumeX,
  Repeat
} from 'lucide-react';
import API_BASE_URL from '../../config/api';
import projectVideo from '../../assets/projects/AICTE IDEA LAB PROJECTS.mp4';
import projectVoice from '../../assets/projects/speech.mp3';
import './OngoingProjectsModal.css';

/* ── Comprehensive 27 Ongoing Projects at AICTE IDEA Lab ── */
const ALL_ONGOING_PROJECTS = [
  {
    id: 'proj-1',
    title: 'Adaptive AI-Based Drone Surveillance System for Real-Time Crowd Risk Assessment and Intelligent Guard Response',
    category: 'AI & Drone Systems',
    lab_name: 'Unmanned Aerial Vehicle Lab',
    gradient: 'linear-gradient(135deg, #2563EB, #06B6D4)',
    icon: PlaneTakeoff
  },
  {
    id: 'proj-2',
    title: 'AgriTwin AI: Autonomous Digital Platform for Precision Agriculture, Predictive Intelligence, and Smart Farm Automation',
    category: 'Agritech & Digital Twin',
    lab_name: 'Artificial Intelligence Lab',
    gradient: 'linear-gradient(135deg, #059669, #10B981)',
    icon: Brain
  },
  {
    id: 'proj-3',
    title: 'Adaptive Simulated Environment to Real Environment Autonomous Ground Vehicle Using Deep Reinforcement Learning and Multimodal Sensor Fusion',
    category: 'Autonomous AGV & DRL',
    lab_name: 'Robotics Lab',
    gradient: 'linear-gradient(135deg, #10B981, #14B8A6)',
    icon: Bot
  },
  {
    id: 'proj-4',
    title: 'AI-Powered Humanoid Robot for Campus Assistance',
    category: 'Humanoid Robotics',
    lab_name: 'Robotics Lab',
    gradient: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
    icon: Bot
  },
  {
    id: 'proj-5',
    title: 'AI-Powered Digital Twin Platform for Automated 3D Crack Detection and Infrastructure Monitoring',
    category: 'Digital Twin & Infra',
    lab_name: 'Edge AI Lab',
    gradient: 'linear-gradient(135deg, #6366F1, #A855F7)',
    icon: Layers
  },
  {
    id: 'proj-6',
    title: 'Real-Time Indian Sign Language to Voice Conversion with Emotion Sensing and Tone Adaptive Speech',
    category: 'Assistive Tech & Speech',
    lab_name: 'Artificial Intelligence Lab',
    gradient: 'linear-gradient(135deg, #EC4899, #A855F7)',
    icon: Brain
  },
  {
    id: 'proj-7',
    title: 'AIoT-Based Smart Home Automation and Monitoring System',
    category: 'AIoT & Smart Home',
    lab_name: 'Internet of Things (IoT) Lab',
    gradient: 'linear-gradient(135deg, #0EA5E9, #6366F1)',
    icon: Wifi
  },
  {
    id: 'proj-8',
    title: 'LoRa-Based Intelligent Geo-Fencing and Real-Time Tourist Alert System',
    category: 'LoRa & Geo-Fencing',
    lab_name: 'Internet of Things (IoT) Lab',
    gradient: 'linear-gradient(135deg, #0EA5E9, #3B82F6)',
    icon: Radio
  },
  {
    id: 'proj-9',
    title: 'Drone-Based Detection of Unidentified Objects in Runway',
    category: 'Aviation Safety',
    lab_name: 'Unmanned Aerial Vehicle Lab',
    gradient: 'linear-gradient(135deg, #2563EB, #7C3AED)',
    icon: Eye
  },
  {
    id: 'proj-10',
    title: 'Reinforcement Learning-Based Intelligent Controller for Non-Linear Systems',
    category: 'Control & Automation',
    lab_name: 'MATLAB / SIMULINK Lab',
    gradient: 'linear-gradient(135deg, #F59E0B, #F97316)',
    icon: Gauge
  },
  {
    id: 'proj-11',
    title: 'Room Occupancy Detection Using WiFi',
    category: 'RF Sensing & Smart Grid',
    lab_name: 'Antenna Design Lab',
    gradient: 'linear-gradient(135deg, #14B8A6, #06B6D4)',
    icon: Wifi
  },
  {
    id: 'proj-12',
    title: 'AI-Powered Smart Solar Panel Maintenance and Autonomous Cleaning Robot',
    category: 'CleanTech Robotics',
    lab_name: 'Advanced Manufacturing Lab',
    gradient: 'linear-gradient(135deg, #F97316, #FBBF24)',
    icon: Zap
  },
  {
    id: 'proj-13',
    title: 'AegisAI: Real-Time Anomaly Detection and Prompt Injection Mitigation Framework for Enterprise LLMs',
    category: 'LLM Security & AI',
    lab_name: 'Artificial Intelligence Lab',
    gradient: 'linear-gradient(135deg, #8B5CF6, #3B82F6)',
    icon: Shield
  },
  {
    id: 'proj-14',
    title: 'Room Activity Detection Using WiFi',
    category: 'RF Human Sensing',
    lab_name: 'Internet of Things (IoT) Lab',
    gradient: 'linear-gradient(135deg, #6366F1, #A855F7)',
    icon: Activity
  },
  {
    id: 'proj-15',
    title: 'Building of Local IoT Cloud Platform for IoT Devices',
    category: 'Cloud & Embedded Tech',
    lab_name: 'Internet of Things (IoT) Lab',
    gradient: 'linear-gradient(135deg, #0EA5E9, #6366F1)',
    icon: Database
  },
  {
    id: 'proj-16',
    title: 'IoT-Based Cloud Computing',
    category: 'Cloud Infrastructure',
    lab_name: 'Internet of Things (IoT) Lab',
    gradient: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
    icon: Server
  },
  {
    id: 'proj-17',
    title: 'Autonomous AI Robot for Intelligent Washbasin Cleaning',
    category: 'Sanitation Robotics',
    lab_name: 'Robotics Lab',
    gradient: 'linear-gradient(135deg, #10B981, #059669)',
    icon: Bot
  },
  {
    id: 'proj-18',
    title: 'Development of AICTE IDEA Lab for Smart Event Management',
    category: 'Smart Campus Tech',
    lab_name: 'Design Thinking Lab',
    gradient: 'linear-gradient(135deg, #FBBF24, #F97316)',
    icon: Lightbulb
  },
  {
    id: 'proj-19',
    title: 'Optimization Intelligence and Carbon SDK',
    category: 'Green Tech & SDK',
    lab_name: 'Edge AI Lab',
    gradient: 'linear-gradient(135deg, #059669, #3B82F6)',
    icon: Sparkles
  },
  {
    id: 'proj-20',
    title: 'Intent-Preserving Prompt Optimization for Token-Efficient Large Language Model Interaction',
    category: 'Generative AI & LLMs',
    lab_name: 'Artificial Intelligence Lab',
    gradient: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
    icon: FileCode
  },
  {
    id: 'proj-21',
    title: 'A Smart Autonomous Plant Module Using IoT with Multi-Sensor Fusion and Mobile App Monitoring',
    category: 'Agritech & Mobile IoT',
    lab_name: 'Arduino Lab',
    gradient: 'linear-gradient(135deg, #F97316, #FBBF24)',
    icon: Cpu
  },
  {
    id: 'proj-22',
    title: 'AI Crime Scene Reconstructor',
    category: 'Forensic AI & XR',
    lab_name: 'Immersive Technologies Lab',
    gradient: 'linear-gradient(135deg, #7C3AED, #EC4899)',
    icon: Glasses
  },
  {
    id: 'proj-23',
    title: 'Smart Waste Segregation System',
    category: 'Environmental Automation',
    lab_name: 'Additive Manufacturing Lab',
    gradient: 'linear-gradient(135deg, #10B981, #06B6D4)',
    icon: Recycle
  },
  {
    id: 'proj-24',
    title: 'Contactless PIN Projection ATM System Using Hand Gestures',
    category: 'HCI & Vision Security',
    lab_name: 'PCB Design Lab',
    gradient: 'linear-gradient(135deg, #14B8A6, #06B6D4)',
    icon: Hand
  },
  {
    id: 'proj-25',
    title: 'Context-Aware Decision Intelligence for Supplier and Purchasing Decisions in an MSME',
    category: 'Decision Intelligence',
    lab_name: 'Design Thinking Lab',
    gradient: 'linear-gradient(135deg, #FBBF24, #F97316)',
    icon: Workflow
  },
  {
    id: 'proj-26',
    title: 'VREL (Virtual Reality Engineering Laboratory)',
    category: 'VR Simulation & XR',
    lab_name: 'Immersive Technologies Lab',
    gradient: 'linear-gradient(135deg, #7C3AED, #3B82F6)',
    icon: Glasses
  },
  {
    id: 'proj-27',
    title: 'Mine Vision-X: Driver Assistance and Fleet Monitoring for Low-Visibility Mine Vehicles',
    category: 'Mining Safety & AI',
    lab_name: 'Simulation Lab',
    gradient: 'linear-gradient(135deg, #2563EB, #7C3AED)',
    icon: Atom
  }
];

export function OngoingProjectsFloatingBtn({ onClick }) {
  return (
    <button 
      className="ongoing-projects-floating-btn" 
      onClick={onClick}
      title="View Ongoing Projects at AICTE IDEA Lab"
    >
      <div className="ongoing-floating-icon-box">
        <FolderGit2 size={22} strokeWidth={2.2} />
        <span className="ongoing-live-indicator"></span>
      </div>
      <div className="ongoing-btn-label-wrapper">
        <span className="ongoing-btn-badge-text">AICTE IDEA LAB</span>
        <span className="ongoing-btn-main-text">Project Ongoing</span>
      </div>
    </button>
  );
}

/* ── Project Video Showcase Modal with Synchronized Audio Voice ── */
export function ProjectVideoModal({ isOpen, onClose, selectedProjectTitle, customVideo, customAudio }) {
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsPlaying(true);
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(e => console.log('Video autoplay prevented:', e));
      }
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(e => console.log('Audio autoplay prevented:', e));
      }
    } else {
      if (videoRef.current) videoRef.current.pause();
      if (audioRef.current) audioRef.current.pause();
    }
  }, [isOpen]);

  const togglePlayPause = () => {
    if (isPlaying) {
      if (videoRef.current) videoRef.current.pause();
      if (audioRef.current) audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (videoRef.current) videoRef.current.play();
      if (audioRef.current) audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMuteVoice = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isVoiceMuted;
      setIsVoiceMuted(!isVoiceMuted);
    }
  };

  const handleVideoEnded = () => {
    // When video loops, restart background voice narration seamlessly
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(e => console.log('Voice audio restart error:', e));
    }
  };

  if (!isOpen) return null;

  const activeVideoSrc = customVideo || projectVideo;
  const activeAudioSrc = customAudio || projectVoice;

  return (
    <div className="ongoing-video-overlay" onClick={onClose}>
      <div className="ongoing-video-container" onClick={(e) => e.stopPropagation()}>
        <button 
          className="ongoing-modal-close-btn" 
          onClick={onClose} 
          style={{ top: '16px', right: '16px' }}
        >
          <X size={20} />
        </button>

        <div className="ongoing-video-header">
          <div className="ongoing-video-title-wrap">
            <Play size={20} fill="#ffffff" color="#ffffff" />
            <h3>{selectedProjectTitle ? `Video Showcase: ${selectedProjectTitle}` : 'AICTE IDEA LAB — Ongoing Projects Showcase'}</h3>
          </div>
          <span className="ongoing-loop-badge">
            <Repeat size={14} /> Loop Mode
          </span>
        </div>

        <div className="ongoing-video-screen-wrapper">
          <video 
            ref={videoRef}
            src={activeVideoSrc}
            loop
            autoPlay
            playsInline
            controls
            onPlay={() => {
              setIsPlaying(true);
              if (audioRef.current && !audioRef.current.muted) audioRef.current.play();
            }}
            onPause={() => {
              setIsPlaying(false);
              if (audioRef.current) audioRef.current.pause();
            }}
            onEnded={handleVideoEnded}
            className="ongoing-video-element"
          />
          <audio 
            ref={audioRef}
            src={activeAudioSrc}
            loop
            autoPlay
          />
        </div>

        <div className="ongoing-video-bar">
          <button className="ongoing-video-control-btn" onClick={togglePlayPause}>
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button className="ongoing-video-control-btn voice" onClick={toggleMuteVoice}>
            {isVoiceMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <span>{isVoiceMuted ? 'Voice Muted' : 'Background Voice Active'}</span>
          </button>

          <span className="ongoing-video-sync-note">
            Synchronized Voice Narration & Continuous Loop
          </span>
        </div>
      </div>
    </div>
  );
}

export function OngoingProjectsModal({ isOpen, onClose }) {
  const [projects, setProjects] = useState(ALL_ONGOING_PROJECTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [selectedVideoTitle, setSelectedVideoTitle] = useState('');
  const [customVideoUrl, setCustomVideoUrl] = useState('');
  const [customAudioUrl, setCustomAudioUrl] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetch(`${API_BASE_URL}/api/popup_settings.php`)
        .then(res => res.json())
        .then(data => {
          if (data && data.status === 'success' && data.settings) {
            if (data.settings.video_url) setCustomVideoUrl(data.settings.video_url);
            if (data.settings.audio_url) setCustomAudioUrl(data.settings.audio_url);
            if (Array.isArray(data.settings.custom_projects) && data.settings.custom_projects.length > 0) {
              setProjects([...data.settings.custom_projects, ...ALL_ONGOING_PROJECTS]);
            } else {
              setProjects(ALL_ONGOING_PROJECTS);
            }
          }
        })
        .catch(err => {
          console.log('Error fetching popup settings in modal:', err);
          setProjects(ALL_ONGOING_PROJECTS);
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOpenVideo = (title = '') => {
    setSelectedVideoTitle(title);
    setIsVideoModalOpen(true);
  };

  // Filter projects by search term
  const filteredProjects = projects.filter(p => {
    return (
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.lab_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <>
      <div className="ongoing-modal-overlay" onClick={onClose}>
        <div className="ongoing-modal-container" onClick={(e) => e.stopPropagation()}>
          
          {/* ── Circular Skeuomorphic Close Button ── */}
          <button className="ongoing-modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>

          {/* ── Modal Header Banner ── */}
          <div className="ongoing-modal-header">
            <div className="ongoing-modal-header-top">
              <div className="ongoing-header-clay-icon">
                <FolderGit2 size={34} strokeWidth={2} />
              </div>
              <div className="ongoing-header-text-block">
                <h2>Ongoing Projects Portal</h2>
                <p>Active research, rapid prototyping, and student innovation initiatives at AICTE IDEA Lab.</p>
              </div>

              {/* 3D Skeuomorphic Header Video Showcase Button */}
              <button 
                className="ongoing-header-video-btn"
                onClick={() => handleOpenVideo('AICTE IDEA Lab Master Showcase')}
                title="Play Video Showcase with Background Voice Narration"
              >
                <Play size={18} fill="#ffffff" color="#ffffff" />
                <span>Watch Video Showcase</span>
              </button>
            </div>

            <div className="ongoing-header-stats-row">
              <div className="ongoing-header-stat-pill">
                <Flame size={15} color="#fb7185" />
                <span><strong>{projects.length}</strong> Active Projects</span>
              </div>
              <div className="ongoing-header-stat-pill">
                <Layers size={15} color="#c084fc" />
                <span><strong>12+</strong> Innovation Domains</span>
              </div>
              <div className="ongoing-header-stat-pill">
                <Users size={15} color="#38bdf8" />
                <span>Interdisciplinary Student Teams</span>
              </div>
            </div>
          </div>

          {/* ── Search Bar ── */}
          <div className="ongoing-modal-controls">
            <div className="ongoing-search-wrapper">
              <Search size={18} className="ongoing-search-icon" />
              <input 
                type="text" 
                className="ongoing-search-input"
                placeholder="Search across all 27 ongoing projects by title, lab, or domain..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* ── Projects Grid Body ── */}
          <div className="ongoing-modal-body">
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project) => {
                const IconComp = project.icon || FolderGit2;
                return (
                  <div key={project.id} className="ongoing-project-card">
                    <div>
                      <div className="ongoing-card-header">
                        {/* Skeuomorphic Convex 3D Project Icon */}
                        <div 
                          className="ongoing-card-clay-icon"
                          style={{ background: project.gradient }}
                        >
                          <IconComp size={24} />
                        </div>
                        
                        <div className="ongoing-card-title-block">
                          <span className="ongoing-project-category">{project.category}</span>
                          <h3 className="ongoing-project-title">{project.title}</h3>
                        </div>
                      </div>
                    </div>

                    {/* Card Meta Footer */}
                    <div className="ongoing-card-footer">
                      <span className="ongoing-lab-tag">
                        <Cpu size={13} />
                        {project.lab_name}
                      </span>

                      <button 
                        className="ongoing-card-video-btn"
                        onClick={() => handleOpenVideo(project.title)}
                        title="Watch project video with background voice"
                      >
                        <Play size={12} fill="#e11d48" color="#e11d48" />
                        <span>Play Video</span>
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem 2rem', color: '#64748b' }}>
                <Info size={44} style={{ color: '#8b5cf6', marginBottom: '0.75rem' }} />
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0' }}>No matching ongoing projects found</h4>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>Try searching with a different keyword.</p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* ── Video Player Modal ── */}
      <ProjectVideoModal 
        isOpen={isVideoModalOpen} 
        onClose={() => setIsVideoModalOpen(false)} 
        selectedProjectTitle={selectedVideoTitle}
        customVideo={customVideoUrl}
        customAudio={customAudioUrl}
      />
    </>
  );
}
