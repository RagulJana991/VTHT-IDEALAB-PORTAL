import React from 'react';
import {
    ChevronRight,
    PanelLeft,
    LayoutDashboard,
    Eye,
    Users,
    GraduationCap,
    Award,
    Settings,
    Calendar,
    Image as ImageIcon,
    Mail,
    Microscope,
    Video
} from 'lucide-react';

const menuItems = [
    { id: "objective", label: "Objective", icon: LayoutDashboard },
    { id: "vision", label: "Vision & Mission", icon: Eye },
    { id: "coordinators", label: "Coordinators", icon: Users },
    { id: "techgurus", label: "Tech Gurus", icon: GraduationCap },
    { id: "ambassadors", label: "Ambassadors", icon: Award },
    { id: "equipment", label: "Major Equipment", icon: Settings },
    { id: "laboratories", label: "State of Art Laboratories", icon: Microscope },
    { id: "vlog", label: "Vlog", icon: Video },
    { id: "gallery", label: "Gallery", icon: ImageIcon },
    { id: "contact", label: "Contact Us", icon: Mail }
];

export default function IdeaLabSidebar({ active, setActive, isCollapsed, onToggle }) {
    return (
        <div className={`idealab-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
            <div className="sidebar-header">
                {!isCollapsed && (
                    <div className="sidebar-brand">
                        <div className="brand-text">
                            <h2 className="instagram-brand-title">IDEA LAB</h2>
                            <span className="brand-subtitle">Innovation & Research Hub</span>
                        </div>
                    </div>
                )}
                <button
                    className="collapse-btn"
                    onClick={onToggle}
                    title={isCollapsed ? "Expand" : "Collapse"}
                >
                    <PanelLeft size={18} />
                </button>
            </div>

            <div className="sidebar-menu">
                {menuItems.map((item) => {
                    const isContact = item.id === "contact";
                    return (
                        <React.Fragment key={item.id}>
                            {isContact && <div className="sidebar-divider" />}
                            <div
                                className={`menu-item ${active === item.id ? 'active' : ''} ${isContact ? 'menu-contact' : ''}`}
                                onClick={() => setActive(item.id)}
                                title={isCollapsed ? item.label : ''}
                            >
                                <div className="menu-item-left">
                                    <div className="sidebar-icon-wrapper">
                                        <item.icon size={18} className="sidebar-icon" />
                                    </div>
                                    {!isCollapsed && <span className="menu-item-text">{item.label}</span>}
                                </div>
                                {!isCollapsed && <ChevronRight size={14} className="chevron" />}
                            </div>
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
}
