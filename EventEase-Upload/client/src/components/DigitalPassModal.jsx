import React, { useMemo } from 'react';
import { formatEventDate, getCategoryStyle } from '../utils/formatters';

function DeterministicQR({ code = 'EE-PASS-0000' }) {
  const cells = useMemo(() => {
    const size = 11;
    const grid = [];
    let hash = 2166136261;
    for (let i = 0; i < code.length; i++) {
      hash ^= code.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const isCorner =
          (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
        const bit = ((hash >> ((r * size + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        if (isCorner || bit === 1) {
          grid.push({ r, c });
        }
      }
    }
    return grid;
  }, [code]);

  return (
    <svg
      viewBox="0 0 110 110"
      width="116"
      height="116"
      className="rounded-3 bg-white p-2 border shadow-sm"
      aria-label={`QR pass for ${code}`}
    >
      {cells.map(({ r, c }, idx) => (
        <rect
          key={idx}
          x={c * 10 + 1}
          y={r * 10 + 1}
          width="8"
          height="8"
          rx="1.8"
          fill="#13112B"
        />
      ))}
    </svg>
  );
}

export default function DigitalPassModal({ registration, show, onClose }) {
  if (!show || !registration || !registration.event) return null;

  const ev = registration.event;
  const cat = getCategoryStyle(ev.category);

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(19, 17, 43, 0.68)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
          <div
            className="p-4 text-white d-flex justify-content-between align-items-start"
            style={{ background: cat.gradient }}
          >
            <div>
              <span className="badge bg-white bg-opacity-25 rounded-pill px-3 py-1 mb-2">
                <i className="bi bi-qr-code-scan me-1"></i>Official EventEase Pass
              </span>
              <h5 className="fw-bold mb-0">{ev.title}</h5>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>

          <div className="modal-body p-4">
            <div className="d-flex align-items-center justify-content-between gap-3 p-3 rounded-4 bg-light border mb-3">
              <div>
                <div className="small text-muted">Attendee</div>
                <div className="fw-bold text-dark">{registration.fullName}</div>
                <div className="small text-muted mb-2">{registration.studentId}</div>
                <span className="badge bg-dark font-monospace px-3 py-2">
                  {registration.ticketCode}
                </span>
              </div>
              <DeterministicQR code={registration.ticketCode} />
            </div>

            <div className="row g-2 small">
              <div className="col-6">
                <div className="p-2 rounded-3 bg-white border">
                  <div className="text-muted">Date</div>
                  <div className="fw-semibold text-dark">{formatEventDate(ev.date)}</div>
                </div>
              </div>
              <div className="col-6">
                <div className="p-2 rounded-3 bg-white border">
                  <div className="text-muted">Status</div>
                  <div className="fw-semibold text-success">{registration.status}</div>
                </div>
              </div>
              <div className="col-12">
                <div className="p-2 rounded-3 bg-white border">
                  <div className="text-muted">Venue</div>
                  <div className="fw-semibold text-dark">{ev.venue}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer border-0 pt-0 px-4 pb-4 d-flex justify-content-between">
            <button
              type="button"
              className="btn btn-ee-secondary btn-sm px-4"
              onClick={() => window.print()}
            >
              <i className="bi bi-printer me-1"></i>Print Pass
            </button>
            <button type="button" className="btn btn-ee-primary btn-sm px-4" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
