import React from 'react';

export default function ToastBanner({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      className="position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 1080, maxWidth: '420px' }}
    >
      <div
        className={`toast show border-0 shadow-lg rounded-4 text-white ${
          isError ? 'bg-danger' : ''
        }`}
        style={
          isError
            ? undefined
            : { background: 'linear-gradient(135deg, #161238 0%, #5B21B6 100%)' }
        }
      >
        <div className="d-flex align-items-center p-3 gap-3">
          <i
            className={`bi ${
              isError ? 'bi-exclamation-octagon-fill' : 'bi-check-circle-fill text-warning'
            } fs-4`}
          ></i>
          <div className="flex-grow-1 small fw-medium">{toast.message}</div>
          <button
            type="button"
            className="btn-close btn-close-white"
            onClick={onClose}
            aria-label="Close"
          ></button>
        </div>
      </div>
    </div>
  );
}
