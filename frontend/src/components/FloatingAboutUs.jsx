import React, { useState } from 'react';

const FloatingAboutUs = () => {
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('team');

  const teamMembers = [
    {
      id: 1,
      name: "ZUBEIR AME ZUBEIR",
      email: "zubeirame11@gmail.com",
      phone: "+255 772 327 918",
      role: "Full Stack Developer",
      image: "/images/team/zubeir.jpeg",
      description: "Project lead and full stack developer specializing in React and Spring Boot."
    },
    {
      id: 2,
      name: "RAUHIA MAKAME KHAMIS",
      email: "rauhiakhamis611@gmail.com  ",
      phone: "+255 716 179 641",
      role: "Frontend Developer",
      image: "/images/team/rauhiya.jpeg",
      description: "Frontend specialist focusing on user experience and responsive design."
    },
    {
      id: 3,
      name: "AMMAR SALUM YUSSUF",
      email: "ammarsalum02@gmail.com",
      phone: "+255 773 032 524",
      role: "Backend Developer",
      image: "/images/team/Ammar.jpeg",
      description: "Backend developer expert in Spring Boot, databases, and API development."
    },
    {
      id: 4,
      name: "NASRA KHAMIS JUMA",
      email: "nasrahamis2024@gmail.com",
      phone: "+255 712 886 484",
      role: "Designer",
      image: "/images/team/Nasra.jpeg",
      description: "A designer in this system is a creative and innovative professional who focuses on delivering a visual and user-focused experience."
    },
    {
      id: 5,
      name: "AISHA MASOUD BAKAR",
      email: "aishaghulam243@gmail.com",
      phone: "+255 618 131 847",
      role: "Frontend Developer",
      image: "/images/team/Aisha.jpeg",
      description: "Frontend developer specializing in modern React applications and UI/UX."
    }
  ];

  return (
    <>
      {/* Floating Button */}
      <button
        className="btn btn-primary position-fixed shadow-lg d-flex align-items-center"
        style={{
          bottom: '30px',
          right: '30px',
          borderRadius: '25px',
          padding: '10px 20px',
          zIndex: 1000,
          border: 'none',
          minWidth: '140px'
        }}
        onClick={() => setShowModal(true)}
      >
        <i className="bi bi-info-circle me-2" style={{ fontSize: '1.2rem' }}></i>
        <span style={{ fontSize: '1rem', fontWeight: '500' }}>About us</span>
      </button>

      {/* Modal */}
      {showModal && (
        <div className="modal d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1001 }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title">
                  <i className="bi bi-info-circle me-2"></i>
                  About Our Project
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                {/* Tabs */}
                <ul className="nav nav-tabs mb-3">
                  <li className="nav-item">
                    <button 
                      className={`nav-link ${activeTab === 'team' ? 'active' : ''}`}
                      onClick={() => setActiveTab('team')}
                    >
                      Our Team
                    </button>
                  </li>
                  <li className="nav-item">
                    <button 
                      className={`nav-link ${activeTab === 'contact' ? 'active' : ''}`}
                      onClick={() => setActiveTab('contact')}
                    >
                      Contact Us
                    </button>
                  </li>
                </ul>

                {/* Team Tab */}
                {activeTab === 'team' && (
                  <div>
                    <div className="text-center mb-4">
                      <h5 className="text-primary mb-2">Our Development Team</h5>
                      <p className="text-muted">
                        Meet the talented students who built this Help Desk System during their internship at ZRA
                      </p>
                    </div>
                    
                    <div className="row g-4">
                      {teamMembers.map((member) => (
                        <div key={member.id} className="col-lg-4 col-md-6">
                          <div className="card h-100 shadow-sm border-0" style={{
                            borderRadius: '15px',
                            transition: 'all 0.4s ease',
                            position: 'relative',
                            overflow: 'hidden'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-10px) scale(1.02)';
                            e.currentTarget.style.boxShadow = '0 20px 40px rgba(13, 110, 253, 0.3), 0 0 30px rgba(13, 110, 253, 0.2)';
                            e.currentTarget.style.background = 'linear-gradient(145deg, #ffffff, #f8f9ff)';
                            e.currentTarget.style.border = '2px solid rgba(13, 110, 253, 0.3)';
                            
                            // Add glowing light effect
                            const glowOverlay = document.createElement('div');
                            glowOverlay.className = 'glow-overlay';
                            glowOverlay.style.cssText = `
                              position: absolute;
                              top: -50%;
                              left: -50%;
                              width: 200%;
                              height: 200%;
                              background: radial-gradient(circle, rgba(13, 110, 253, 0.1) 0%, transparent 70%);
                              pointer-events: none;
                              animation: pulse 2s infinite;
                              z-index: 0;
                            `;
                            e.currentTarget.appendChild(glowOverlay);
                            
                            // Add CSS animation if not exists
                            if (!document.querySelector('#glow-animation')) {
                              const style = document.createElement('style');
                              style.id = 'glow-animation';
                              style.textContent = `
                                @keyframes pulse {
                                  0%, 100% { opacity: 0.3; transform: scale(1); }
                                  50% { opacity: 0.6; transform: scale(1.1); }
                                }
                                @keyframes shimmer {
                                  0% { transform: translateX(-100%); }
                                  100% { transform: translateX(100%); }
                                }
                              `;
                              document.head.appendChild(style);
                            }
                            
                            // Add shimmer effect
                            const shimmer = document.createElement('div');
                            shimmer.className = 'shimmer-effect';
                            shimmer.style.cssText = `
                              position: absolute;
                              top: 0;
                              left: 0;
                              width: 100%;
                              height: 100%;
                              background: linear-gradient(90deg, transparent 30%, rgba(255, 255, 255, 0.4) 50%, transparent 70%);
                              animation: shimmer 1.5s ease-in-out;
                              pointer-events: none;
                              z-index: 1;
                            `;
                            e.currentTarget.appendChild(shimmer);
                            
                            // Remove shimmer after animation
                            setTimeout(() => {
                              if (shimmer.parentNode) shimmer.remove();
                            }, 1500);
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0) scale(1)';
                            e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
                            e.currentTarget.style.background = '#ffffff';
                            e.currentTarget.style.border = 'none';
                            
                            // Remove glow overlay
                            const glowOverlay = e.currentTarget.querySelector('.glow-overlay');
                            if (glowOverlay) glowOverlay.remove();
                          }}>
                            <div className="card-body text-center p-4" style={{ position: 'relative', zIndex: 2 }}>
                              {/* Profile Image */}
                              <div className="position-relative mb-3">
                                <div style={{
                                  position: 'relative',
                                  display: 'inline-block'
                                }}
                                onMouseEnter={(e) => {
                                  const img = e.currentTarget.querySelector('img');
                                  if (img) {
                                    img.style.boxShadow = '0 0 30px rgba(13, 110, 253, 0.6), 0 0 60px rgba(13, 110, 253, 0.3)';
                                    img.style.transform = 'scale(1.05)';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  const img = e.currentTarget.querySelector('img');
                                  if (img) {
                                    img.style.boxShadow = '0 4px 15px rgba(13, 110, 253, 0.2)';
                                    img.style.transform = 'scale(1)';
                                  }
                                }}>
                                  <img 
                                    src={member.image} 
                                    alt={member.name}
                                    className="rounded-circle border border-3 border-primary"
                                    style={{ 
                                      width: '100px', 
                                      height: '100px', 
                                      objectFit: 'cover',
                                      boxShadow: '0 4px 15px rgba(13, 110, 253, 0.2)',
                                      transition: 'all 0.4s ease'
                                    }}
                                  />
                                </div>
                                <div className="position-absolute bottom-0 end-0 bg-primary rounded-circle d-flex align-items-center justify-content-center" 
                                     style={{ 
                                       width: '30px', 
                                       height: '30px', 
                                       border: '3px solid white',
                                       transition: 'all 0.3s ease'
                                     }}
                                     onMouseEnter={(e) => {
                                       e.currentTarget.style.background = 'linear-gradient(45deg, #0d6efd, #6610f2)';
                                       e.currentTarget.style.boxShadow = '0 0 20px rgba(13, 110, 253, 0.8)';
                                       e.currentTarget.style.transform = 'scale(1.1)';
                                     }}
                                     onMouseLeave={(e) => {
                                       e.currentTarget.style.background = '#0d6efd';
                                       e.currentTarget.style.boxShadow = 'none';
                                       e.currentTarget.style.transform = 'scale(1)';
                                     }}>
                                  <i className="bi bi-code-slash text-white" style={{ fontSize: '0.8rem' }}></i>
                                </div>
                              </div>
                              
                              {/* Name and Role */}
                              <h6 className="card-title text-dark fw-bold mb-1" style={{ fontSize: '1.1rem' }}>
                                {member.name}
                              </h6>
                              <p className="text-primary mb-3" style={{ 
                                fontSize: '0.85rem', 
                                fontWeight: '500',
                                fontStyle: 'italic'
                              }}>
                                {member.role}
                              </p>
                              
                              {/* Description */}
                              <p className="text-muted small mb-3" style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                                {member.description}
                              </p>
                              
                              {/* Contact Info */}
                              <div className="border-top pt-3">
                                <div className="d-flex align-items-center justify-content-center mb-2">
                                  <i className="bi bi-envelope text-primary me-2" style={{ fontSize: '0.9rem' }}></i>
                                  <span className="small text-muted" style={{ fontSize: '0.8rem' }}>
                                    {member.email.length > 25 ? member.email.substring(0, 25) + '...' : member.email}
                                  </span>
                                </div>
                                <div className="d-flex align-items-center justify-content-center">
                                  <i className="bi bi-phone text-primary me-2" style={{ fontSize: '0.9rem' }}></i>
                                  <span className="small text-muted" style={{ fontSize: '0.8rem' }}>
                                    {member.phone}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {/* Project Info */}
                    <div className="mt-5 p-4 bg-light rounded-3">
                      <div className="row align-items-center">
                        <div className="col-md-8">
                          <h6 className="text-primary mb-2">
                            <i className="bi bi-award me-2"></i>
                            ZRA Internship Project 2025
                          </h6>
                          <p className="text-muted mb-0 small">
                            This Help Desk Management System represents the collaborative effort of our team 
                            during our internship at Zanzibar Revenue Authority, combining modern web technologies 
                            with practical business solutions.
                          </p>
                        </div>
                        <div className="col-md-4 text-center">
                          <div className="badge bg-success fs-6 p-3 rounded-circle">
                            <i className="bi bi-check-lg"></i>
                          </div>
                          <div className="small text-muted mt-2">Project Completed</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Contact Tab */}
                {activeTab === 'contact' && (
                  <div>
                    <h6 className="text-primary mb-3">Contact Information</h6>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="card">
                          <div className="card-body">
                            <h6 className="card-title">
                              <i className="bi bi-building me-2 text-primary"></i>
                              Zanzibar Revenue Authority
                            </h6>
                            <div className="mb-2">
                              <i className="bi bi-geo-alt me-2 text-primary"></i>
                              P.O. Box 2072, Zanzibar
                            </div>
                            <div className="mb-2">
                              <i className="bi bi-telephone me-2 text-primary"></i>
                              +255 24 223 3041
                            </div>
                            <div className="mb-2">
                              <i className="bi bi-envelope me-2 text-primary"></i>
                              zra@zanrevenue.org
                            </div>
                            <div>
                              <i className="bi bi-globe me-2 text-primary"></i>
                              www.zanrevenue.org
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="card">
                          <div className="card-body">
                            <h6 className="card-title">
                              <i className="bi bi-headset me-2 text-primary"></i>
                              Technical Support
                            </h6>
                            <div className="mb-2">
                              <i className="bi bi-envelope me-2 text-primary"></i>
                              helpdesk@zra.go.tz
                            </div>
                            <div className="mb-2">
                              <i className="bi bi-telephone me-2 text-primary"></i>
                              +255 24 223 1100
                            </div>
                            <div>
                              <i className="bi bi-clock me-2 text-primary"></i>
                              Mon - Fri: 8:00 AM - 5:00 PM
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4">
                      <h6 className="text-primary">About This System</h6>
                      <p className="text-muted">
                        The Online Help Desk Application and Management System was developed to streamline 
                        support processes and improve customer service efficiency at ZRA. This system allows 
                        users to submit, track, and manage support tickets while providing administrators 
                        with powerful tools for issue resolution and reporting.
                      </p>
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingAboutUs;
