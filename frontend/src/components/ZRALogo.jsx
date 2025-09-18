import React from 'react';

const ZRALogo = ({ pageTitle = "Dashboard" }) => {
  return (
    <div className="bg-light border-end vh-100 d-flex align-items-start justify-content-center pt-4" 
         style={{
           width: '280px', 
           borderColor: '#ffc107', 
           borderWidth: '3px',
           background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
           minWidth: '280px',
           flexShrink: 0
         }}>
      <div className="text-center">
        <div className="mb-3">
          <img 
            src="/zralogo.png" 
            alt="ZRA Logo" 
            className="img-fluid"
            style={{
              maxWidth: '180px',
              height: 'auto',
              border: '3px solid #ffc107',
              borderRadius: '15px',
              padding: '15px',
              backgroundColor: 'white',
              boxShadow: '0 8px 16px rgba(255, 193, 7, 0.3)',
              transition: 'transform 0.3s ease'
            }}
            onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
          />
        </div>
        <div className="mt-3 p-2" style={{
          background: 'rgba(255, 193, 7, 0.1)',
          borderRadius: '10px',
          border: '1px solid rgba(255, 193, 7, 0.3)'
        }}>
          <h6 className="text-primary mb-0" style={{
            fontSize: '13px', 
            fontWeight: 'bold',
            textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
          }}>
            Zanzibar Revenue
          </h6>
          <h6 className="text-primary mb-2" style={{
            fontSize: '13px', 
            fontWeight: 'bold',
            textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
          }}>
            Authority
          </h6>
          <div className="badge bg-warning text-dark" style={{
            fontSize: '11px',
            padding: '6px 12px'
          }}>
            {pageTitle}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZRALogo;
