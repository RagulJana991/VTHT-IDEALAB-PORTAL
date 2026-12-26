import React, { useState, useEffect, useRef } from 'react';
import PublicHeader from '../components/PublicHeader';
import PublicFooter from '../components/PublicFooter';
import IdeaLabSidebar from '../components/IdeaLabSidebar';
import Objective from '../components/IdeaLabSections/Objective';
import VisionMission from '../components/IdeaLabSections/VisionMission';
import Coordinators from '../components/IdeaLabSections/Coordinators';
import Equipment from '../components/IdeaLabSections/Equipment';
import TechGurus from '../components/IdeaLabSections/TechGurus';
import Ambassadors from '../components/IdeaLabSections/Ambassadors';
import StateOfArtLaboratories from '../components/IdeaLabSections/StateOfArtLaboratories';
import Gallery from '../components/IdeaLabSections/Gallery';
import Vlog from '../components/IdeaLabSections/Vlog';
import Contact from '../components/IdeaLabSections/Contact';
import { OngoingProjectsFloatingBtn, OngoingProjectsModal } from '../components/IdeaLabSections/OngoingProjectsModal';
import { ComponentsFloatingBtn, ComponentsAccessModal } from '../components/IdeaLabSections/ComponentsAccessModal';
import API_BASE_URL from '../config/api';

import './IdeaLabLanding.css';

export default function IdeaLabLanding() {
    const [active, setActive] = useState('objective');
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isOngoingModalOpen, setIsOngoingModalOpen] = useState(false);
    const [isComponentsModalOpen, setIsComponentsModalOpen] = useState(false);
    const [isPopupEnabled, setIsPopupEnabled] = useState(() => {
        return localStorage.getItem("aicte_popup_disabled") !== "true";
    });
    const contentRef = useRef(null);

    // Fetch live popup toggle setting from backend
    useEffect(() => {
        fetch(`${API_BASE_URL}/api/popup_settings.php`)
            .then(res => res.json())
            .then(data => {
                if (data && data.status === 'success' && data.settings) {
                    const enabled = data.settings.popup_enabled !== false;
                    setIsPopupEnabled(enabled);
                    localStorage.setItem("aicte_popup_disabled", enabled ? "false" : "true");
                }
            })
            .catch(err => console.log('Popup settings fetch error:', err));
    }, []);

    // Auto-scroll to top when switching sections
    useEffect(() => {
        if (contentRef.current) {
            contentRef.current.scrollTop = 0;
        }
    }, [active]);

    const renderSection = () => {
        switch (active) {
            case 'objective': return <Objective />;
            case 'vision': return <VisionMission />;
            case 'coordinators': return <Coordinators />;
            case 'techgurus': return <TechGurus />;
            case 'ambassadors': return <Ambassadors />;
            case 'equipment': return <Equipment />;
            case 'laboratories': return <StateOfArtLaboratories />;
            case 'vlog': return <Vlog />;
            case 'gallery': return <Gallery />;
            case 'contact': return <Contact />;
            default: return <Objective />;
        }
    };

    return (
        <div className={`idealab-landing-page ${isCollapsed ? 'sidebar-collapsed' : ''}`}>
            <PublicHeader />

            <main className="landing-layout">
                <aside className="landing-sidebar-area">
                    <IdeaLabSidebar
                        active={active}
                        setActive={setActive}
                        isCollapsed={isCollapsed}
                        onToggle={() => setIsCollapsed(!isCollapsed)}
                    />
                </aside>

                <section className="landing-content-area" ref={contentRef}>
                    {renderSection()}
                </section>
            </main>

            {/* ── 3D Floating Action Buttons Stack (Components & Ongoing Projects) ── */}
            <div className="landing-floating-actions-group">
                <ComponentsFloatingBtn onClick={() => setIsComponentsModalOpen(true)} />
                {isPopupEnabled && (
                    <OngoingProjectsFloatingBtn onClick={() => setIsOngoingModalOpen(true)} />
                )}
            </div>

            {/* ── Modals ── */}
            <ComponentsAccessModal 
                isOpen={isComponentsModalOpen} 
                onClose={() => setIsComponentsModalOpen(false)} 
            />

            {isPopupEnabled && (
                <OngoingProjectsModal 
                    isOpen={isOngoingModalOpen} 
                    onClose={() => setIsOngoingModalOpen(false)} 
                />
            )}

            <PublicFooter />
        </div>
    );
}
