import React from 'react';
import {
  Calendar,
  Clock,
  Users,
  Phone,
  Mail,
  Crown,
  Sparkles,
  MapPin,
  CheckCircle2,
  Clock3,
  XCircle,
  Edit2,
  Trash2,
  UtensilsCrossed,
  Tag
} from 'lucide-react';

export const ReservationCard = ({ reservation, onEdit, onDelete, onStatusChange }) => {
  const {
    id,
    customerName,
    customerPhone,
    customerEmail,
    guestCount,
    tableArea,
    tableNumber,
    reservationDate,
    reservationTime,
    occasion,
    specialRequests,
    isVIP,
    status
  } = reservation;

  // Format date display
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
    <div className={`reservation-card ${isVIP ? 'vip-highlight' : ''}`}>
      {/* Top Header Row */}
      <div className="card-top-bar">
        <div className="card-header-left">
          <span className="reservation-id">{id}</span>
          {isVIP && (
            <span className="badge-vip">
              <Crown size={13} /> VIP Guest
            </span>
          )}
        </div>
        <span className={statusClass}>
          {status === 'Confirmed' && <CheckCircle2 size={13} />}
          {status === 'Seated' && <UtensilsCrossed size={13} />}
          {status === 'Completed' && <Clock3 size={13} />}
          {status === 'Cancelled' && <XCircle size={13} />}
          {status}
        </span>
      </div>

      {/* Customer Profile Row */}
      <div className="card-customer-info">
        <div className="customer-avatar">
          {customerName ? customerName.charAt(0).toUpperCase() : 'G'}
        </div>
        <div className="customer-meta">
          <h3 className="customer-name">{customerName}</h3>
          <div className="customer-party-badge">
            <Users size={13} />
            <span>Party of {guestCount} {guestCount === 1 ? 'Guest' : 'Guests'}</span>
          </div>
        </div>
      </div>

      {/* Table & Schedule Details Grid */}
      <div className="card-details-grid">
        <div className="detail-item">
          <MapPin size={15} className="detail-icon" />
          <div>
            <span className="detail-label">Seating Area</span>
            <p className="detail-value">{tableArea}</p>
            {tableNumber && <span className="table-tag">{tableNumber}</span>}
          </div>
        </div>

        <div className="detail-item">
          <Calendar size={15} className="detail-icon" />
          <div>
            <span className="detail-label">Date & Time</span>
            <p className="detail-value">{formatDate(reservationDate)}</p>
            <span className="time-tag">
              <Clock size={12} /> {reservationTime}
            </span>
          </div>
        </div>
      </div>

      {/* Occasion & Contact Row */}
      <div className="card-sub-info-row">
        {occasion && (
          <span className="occasion-chip">
            <Tag size={12} /> {occasion}
          </span>
        )}
        {customerPhone && (
          <span className="contact-chip" title="Phone">
            <Phone size={12} /> {customerPhone}
          </span>
        )}
        {customerEmail && (
          <span className="contact-chip" title="Email">
            <Mail size={12} /> {customerEmail}
          </span>
        )}
      </div>

      {/* Special Requests / Notes */}
      {specialRequests && (
        <div className="card-requests-box">
          <span className="requests-label">Special Requests / Notes:</span>
          <p className="requests-text">{specialRequests}</p>
        </div>
      )}

      {/* Card Action Footer */}
      <div className="card-actions-footer">
        <div className="status-selector-wrapper">
          <label htmlFor={`status-${id}`} className="sr-only">Change Status</label>
          <select
            id={`status-${id}`}
            value={status}
            onChange={(e) => onStatusChange(id, e.target.value)}
            className="status-select-input"
          >
            <option value="Confirmed">Confirmed</option>
            <option value="Seated">Seated</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="btn-group-actions">
          <button
            type="button"
            className="action-btn action-edit"
            onClick={() => onEdit(reservation)}
            title="Edit Reservation"
            aria-label="Edit Reservation"
          >
            <Edit2 size={15} />
            <span>Edit</span>
          </button>
          <button
            type="button"
            className="action-btn action-delete"
            onClick={() => onDelete(id)}
            title="Cancel & Delete Reservation"
            aria-label="Cancel Reservation"
          >
            <Trash2 size={15} />
            <span>Cancel</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReservationCard;
