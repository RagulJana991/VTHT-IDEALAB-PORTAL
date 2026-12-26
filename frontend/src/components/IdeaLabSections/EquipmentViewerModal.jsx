import React from 'react';

export default function EquipmentViewerModal({ equipment, onClose }) {
  if (!equipment) return null;

  return (
    <div className="lab-modal-overlay" onClick={onClose}>
      <div 
        className="lab-modal-content equipment-modal-content" 
        style={{ maxWidth: '640px', padding: '2.5rem' }} 
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          className="lab-modal-close" 
          style={{ color: '#0f172a', background: 'rgba(15, 23, 42, 0.05)', borderColor: 'rgba(15, 23, 42, 0.1)' }}
          onClick={onClose}
        >
          ×
        </button>
        
        <div className="equipment-viewer-details" style={{ width: '100%' }}>
          <h3 
            className="equipment-viewer-title" 
            style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '1.5rem', marginTop: 0 }}
          >
            {equipment.equipment_name}
          </h3>
          
          <div className="equipment-detail-section" style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#334155', marginBottom: '0.6rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '4px' }}>
              Description
            </h4>
            <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.65', margin: 0 }}>
              {equipment.equipment_description}
            </p>
          </div>

          {equipment.equipment_specifications && (
            <div className="equipment-detail-section">
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#334155', marginBottom: '0.6rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '4px' }}>
                Specifications
              </h4>
              <div 
                className="specifications-box" 
                style={{ 
                  background: '#f8fafc', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '12px', 
                  padding: '1.25rem',
                  color: '#475569',
                  fontSize: '0.9rem',
                  lineHeight: '1.65',
                  whiteSpace: 'pre-wrap'
                }}
              >
                {equipment.equipment_specifications}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

