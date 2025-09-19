import React, { useState } from 'react';

const SimpleFormModal = ({ show, onHide, title, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: 'IT Support',
    priority: 'MEDIUM',
    roomNumber: '',
    incidentImage: null
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file') {
      const file = files[0];
      setFormData(prev => ({
        ...prev,
        [name]: file
      }));
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        setImagePreview(null);
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    console.log('SimpleFormModal: Submitting:', formData);

    // Basic validation - Only title and description are required
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Please fill in all required fields (Title and Description). Image upload is optional.');
      setLoading(false);
      return;
    }

    try {
      const hasImage = formData.incidentImage ? 'with image' : 'without image';
      console.log(`SimpleFormModal: Submitting incident ${hasImage}:`, formData);
      
      await onSubmit(formData);
      
      console.log(`✅ Incident submitted successfully ${hasImage}!`);
      // Reset form on successful submission
      setFormData({
        title: '',
        description: '',
        department: 'IT Support',
        priority: 'MEDIUM',
        roomNumber: '',
        incidentImage: null
      });
      setImagePreview(null);
      onHide();
    } catch (error) {
      console.error('Error submitting form:', error);
      setError(error.message || 'Failed to submit issue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <>
      <style>
        {`
          .required-asterisk {
            color: #e53935;
            font-weight: bold;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          .sfm-input,
          .sfm-select,
          .sfm-textarea {
            border: 1px solid #007bff;
            border-radius: 4px;
            font-size: 16px;
            box-sizing: border-box;
            padding: 10px;
            width: 100%;
            outline: none;
            background-color: #89baf1ff;
            color: #111;
          }
          .sfm-input:focus,
          .sfm-select:focus,
          .sfm-textarea:focus {
            border: 2px solid #FFD600 !important;
            background-color: #fffde7;
          }
        `}
      </style>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onHide();
          }
        }}
      >
        <div
          style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            width: '90%',
            maxWidth: '500px',
            maxHeight: '90%',
            overflow: 'auto'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>{title}</h3>
            <button
              onClick={onHide}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer'
              }}
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{
                padding: '10px',
                marginBottom: '15px',
                backgroundColor: '#f8d7da',
                border: '1px solid #f5c2c7',
                borderRadius: '4px',
                color: '#842029'
              }}>
                <strong>Error:</strong> {error}
              </div>
            )}

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>
                Incident Title <span className="required-asterisk">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter incident title"
                required
                className="sfm-input"
                style={{ backgroundColor: loading ? '#757e86ff' : undefined }}
              />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>
                Department <span className="required-asterisk">*</span>
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
                className="sfm-select"
                style={{ backgroundColor: loading ? '#757e86ff' : undefined }}
              >
                <option value="IT Support">IT Support</option>
                <option value="Administration">Administration</option>
                <option value="Customs">Customs</option>
                <option value="Tax Services">Tax Services</option>
                <option value="Revenue Analysis">Revenue Analysis</option>
                <option value="General">General</option>
              </select>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>
                Room Number
              </label>
              <input
                type="text"
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                placeholder="Enter room number (optional)"
                className="sfm-input"
                style={{ backgroundColor: loading ? '#757e86ff' : undefined }}
              />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', color: '#495057', fontWeight: '500' }}>
                📷 Upload Image <span style={{ color: '#6c757d', fontWeight: '400', fontSize: '14px' }}>(Optional - Submit with or without image)</span>
              </label>
              <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
                <input
                  type="file"
                  name="incidentImage"
                  accept="image/*"
                  onChange={handleChange}
                  id="incidentImageInput"
                  style={{
                    opacity: 0,
                    width: '100%',
                    height: '44px',
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    zIndex: 2
                  }}
                  disabled={loading}
                />
                <label htmlFor="incidentImageInput"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#f8f9fa',
                    border: '2px dashed #28a745',
                    borderRadius: '6px',
                    color: '#28a745',
                    fontWeight: 500,
                    fontSize: '15px',
                    height: '44px',
                    width: '100%',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    transition: 'border 0.2s, background 0.2s',
                    zIndex: 1
                  }}
                  onMouseOver={e => {
                    if (!loading) {
                      e.currentTarget.style.background = '#e8f5e8';
                      e.currentTarget.style.borderColor = '#1e7e34';
                    }
                  }}
                  onMouseOut={e => {
                    if (!loading) {
                      e.currentTarget.style.background = '#f8f9fa';
                      e.currentTarget.style.borderColor = '#28a745';
                    }
                  }}
                >
                  <i className="bi bi-upload" style={{ marginRight: 8, fontSize: 18 }}></i>
                  {formData.incidentImage ? `✅ ${formData.incidentImage.name}` : '📁 Choose Image File (Optional)'}
                </label>
              </div>
              {imagePreview && (
                <div style={{ marginTop: '10px' }}>
                  <img src={imagePreview} alt="Incident Preview" style={{ maxWidth: '100%', maxHeight: '180px', borderRadius: '6px', border: '1px solid #eee', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }} />
                  <p style={{ fontSize: '12px', color: '#6c757d', marginTop: '5px', textAlign: 'center' }}>Image preview - you can submit without this image if needed</p>
                </div>
              )}
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>
                Priority <span className="required-asterisk">*</span>
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                required
                className="sfm-select"
                style={{ backgroundColor: loading ? '#757e86ff' : undefined }}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>
                Description <span className="required-asterisk">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the incident in detail"
                required
                rows={4}
                className="sfm-textarea"
                style={{ backgroundColor: loading ? '#757e86ff' : undefined, resize: 'vertical' }}
              />
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              marginTop: '20px',
              paddingTop: '15px',
              borderTop: '1px solid #eee'
            }}>
              <button
                type="button"
                onClick={onHide}
                disabled={loading}
                style={{
                  padding: '12px 24px',
                  border: '1px solid #6c757d',
                  borderRadius: '6px',
                  backgroundColor: '#fff',
                  color: '#6c757d',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  opacity: loading ? 0.6 : 1,
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.target.style.backgroundColor = '#6c757d';
                    e.target.style.color = '#fff';
                  }
                }}
                onMouseOut={(e) => {
                  if (!loading) {
                    e.target.style.backgroundColor = '#fff';
                    e.target.style.color = '#6c757d';
                  }
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius: '6px',
                  backgroundColor: loading ? '#6c757d' : '#007bff',
                  color: 'white',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.target.style.backgroundColor = '#0056b3';
                  }
                }}
                onMouseOut={(e) => {
                  if (!loading) {
                    e.target.style.backgroundColor = '#007bff';
                  }
                }}
              >
                {loading && (
                  <div style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid #ffffff',
                    borderTop: '2px solid transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }}></div>
                )}
                {loading ? 'Submitting...' : 'Submit Incident'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default SimpleFormModal;
