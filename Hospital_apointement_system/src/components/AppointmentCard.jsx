import React from 'react';
import {
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  Stethoscope,
  AlertOctagon,
  CheckCircle,
  Clock3,
  XCircle,
  Edit2,
  Trash2,
  MoreVertical
} from 'lucide-react';

export const AppointmentCard = ({ appointment, onEdit, onDelete, onStatusChange }) => {
  const {
    id,
    patientName,
    patientAge,
    patientGender,
    patientPhone,
    patientEmail,
    departmentName,
    doctorName,
    appointmentDate,
    appointmentTime,
    reason,
    isEmergency,
    status
  } = appointment;

  // Format date for readable display (e.g. "Aug 12, 2026")
  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const statusClass = `status-badge status-${status.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

  return (
    <div className={`appointment-card ${isEmergency ? 'emergency-highlight' : ''}`}>
      {/* Top Bar: ID, Emergency Flag, Status */}
      <div className="card-top-bar">
        <div className="card-header-left">
          <span className="appointment-id">{id}</span>
          {isEmergency && (
            <span className="badge-emergency">
              <AlertOctagon size={14} /> Emergency
            </span>
          )}
        </div>
        <span className={statusClass}>
          {status === 'Scheduled' && <Clock3 size={13} />}
          {status === 'In-Progress' && <Clock size={13} />}
          {status === 'Completed' && <CheckCircle size={13} />}
          {status === 'Cancelled' && <XCircle size={13} />}
          {status}
        </span>
      </div>

      {/* Patient Profile */}
      <div className="card-patient-info">
        <div className="patient-avatar">
          {patientName ? patientName.charAt(0).toUpperCase() : 'P'}
        </div>
        <div className="patient-meta">
          <h3 className="patient-name">{patientName}</h3>
          <p className="patient-subtext">
            {patientAge} yrs • {patientGender}
          </p>
        </div>
      </div>

      {/* Doctor & Schedule Grid */}
      <div className="card-details-grid">
        <div className="detail-item">
          <Stethoscope size={15} className="detail-icon" />
          <div>
            <span className="detail-label">Doctor & Dept</span>
            <p className="detail-value">{doctorName}</p>
            <span className="department-tag">{departmentName}</span>
          </div>
        </div>

        <div className="detail-item">
          <Calendar size={15} className="detail-icon" />
          <div>
            <span className="detail-label">Date & Time</span>
            <p className="detail-value">{formatDate(appointmentDate)}</p>
            <span className="time-tag">
              <Clock size={12} /> {appointmentTime}
            </span>
          </div>
        </div>
      </div>

      {/* Patient Contact Info */}
      <div className="card-contact-row">
        {patientPhone && (
          <span className="contact-chip" title="Phone">
            <Phone size={13} /> {patientPhone}
          </span>
        )}
        {patientEmail && (
          <span className="contact-chip" title="Email">
            <Mail size={13} /> {patientEmail}
          </span>
        )}
      </div>

      {/* Reason / Clinical Notes */}
      {reason && (
        <div className="card-reason-box">
          <span className="reason-label">Clinical Notes / Symptoms:</span>
          <p className="reason-text">{reason}</p>
        </div>
      )}

      {/* Card Actions */}
      <div className="card-actions-footer">
        {/* Status Quick Changer */}
        <div className="status-selector-wrapper">
          <label htmlFor={`status-${id}`} className="sr-only">Change Status</label>
          <select
            id={`status-${id}`}
            value={status}
            onChange={(e) => onStatusChange(id, e.target.value)}
            className="status-select-input"
          >
            <option value="Scheduled">Scheduled</option>
            <option value="In-Progress">In-Progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="btn-group-actions">
          <button
            type="button"
            className="action-btn action-edit"
            onClick={() => onEdit(appointment)}
            title="Edit Appointment"
            aria-label="Edit Appointment"
          >
            <Edit2 size={16} />
            <span className="btn-label">Edit</span>
          </button>
          <button
            type="button"
            className="action-btn action-delete"
            onClick={() => onDelete(id)}
            title="Delete Appointment"
            aria-label="Delete Appointment"
          >
            <Trash2 size={16} />
            <span className="btn-label">Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppointmentCard;
