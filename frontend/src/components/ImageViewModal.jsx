import React, { useState, useEffect } from 'react';
import { issuesAPI } from '../services/api';

const ImageViewModal = ({ show, onHide, issueId, issueTitle }) => {
  const [imageData, setImageData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (show && issueId) {
      loadImageData();
    }
  }, [show, issueId]);

  const loadImageData = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await issuesAPI.getIssueImage(issueId);
      setImageData(data);
    } catch (error) {
      console.error('Error loading image data:', error);
      setError(error.message || 'Failed to load image information');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setImageData(null);
    setError('');
    onHide();
  };

  if (!show) return null;

  return (
    <>
      <style>
        {`
          .image-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1050;
            padding: 20px;
          }
          
          .image-modal-content {
            background: white;
            border-radius: 12px;
            max-width: 90vw;
            max-height: 90vh;
            overflow: auto;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            position: relative;
          }
          
          .image-modal-header {
            padding: 20px 20px 10px 20px;
            border-bottom: 1px solid #e9ecef;
            background: #f8f9fa;
            border-radius: 12px 12px 0 0;
          }
          
          .image-modal-body {
            padding: 20px;
            text-align: center;
          }
          
          .incident-image {
            max-width: 100%;
            max-height: 70vh;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
            border: 2px solid #e9ecef;
          }
          
          .close-button {
            position: absolute;
            top: 15px;
            right: 20px;
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: #6c757d;
            width: 30px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: all 0.2s;
          }
          
          .close-button:hover {
            background-color: #dc3545;
            color: white;
          }
          
          .image-info {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin-top: 15px;
            text-align: left;
          }
          
          .loading-spinner {
            border: 4px solid #f3f3f3;
            border-top: 4px solid #007bff;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
            margin: 20px auto;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
      
      <div className="image-modal-overlay" onClick={handleClose}>
        <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="image-modal-header">
            <h5 className="mb-0 text-primary">
              <i className="bi bi-image me-2"></i>
              Incident Image
            </h5>
            <button className="close-button" onClick={handleClose} title="Close">
              ×
            </button>
          </div>
          
          <div className="image-modal-body">
            {loading && (
              <div>
                <div className="loading-spinner"></div>
                <p className="text-muted">Loading image...</p>
              </div>
            )}
            
            {error && (
              <div className="alert alert-danger">
                <i className="bi bi-exclamation-triangle me-2"></i>
                {error}
              </div>
            )}
            
            {imageData && !loading && !error && (
              <>
                {imageData.hasImage ? (
                  <div>
                    <img 
                      src={`/api${imageData.imageUrl}`}
                      alt="Incident attachment"
                      className="incident-image"
                      onError={(e) => {
                        console.error('Failed to load image');
                        setError('Failed to load image. The file may have been moved or deleted.');
                      }}
                    />
                    
                    <div className="image-info">
                      <h6 className="text-primary mb-2">
                        <i className="bi bi-info-circle me-2"></i>
                        Incident Details
                      </h6>
                      <p className="mb-1"><strong>Title:</strong> {imageData.issueTitle}</p>
                      <p className="mb-1"><strong>Status:</strong> {imageData.message}</p>
                      <p className="mb-0 text-muted">
                        <small>
                          <i className="bi bi-camera me-1"></i>
                          Image uploaded by staff member to help describe the issue
                        </small>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <i className="bi bi-image" style={{ fontSize: '48px', color: '#6c757d' }}></i>
                    <h5 className="mt-3 text-muted">No Image Attached</h5>
                    <p className="text-muted">
                      This incident was submitted without an image attachment.
                    </p>
                    <div className="image-info">
                      <h6 className="text-primary mb-2">Incident Details</h6>
                      <p className="mb-0"><strong>Title:</strong> {imageData.issueTitle}</p>
                    </div>
                  </div>
                )}
              </>
            )}
            
            <div className="mt-3">
              <button 
                className="btn btn-secondary"
                onClick={handleClose}
              >
                <i className="bi bi-x-lg me-1"></i>
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ImageViewModal;
