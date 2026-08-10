import React from 'react';
import {
  Film,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  DollarSign,
  User,
  Phone,
  Crown,
  CheckCircle2,
  Clock3,
  XCircle,
  Edit2,
  Trash2,
  Sparkles,
  QrCode
} from 'lucide-react';

export const BookingCard = ({ booking, onEdit, onDelete, onStatusChange }) => {
  const {
    id,
    customerName,
    customerPhone,
    customerEmail,
    movieTitle,
    movieGenre,
    theaterScreen,
    experienceType,
    showDate,
    showTime,
    seatNumbers = [],
    ticketCount,
    ticketPrice,
    totalAmount,
    paymentStatus,
    isVIP,
    status
  } = booking;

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
    <div className={`ticket-card ${isVIP ? 'vip-ticket-highlight' : ''}`}>
      {/* Perforated Left Stub Punchout */}
      <div className="ticket-punchout punchout-top"></div>
      <div className="ticket-punchout punchout-bottom"></div>

      {/* Top Bar: ID, VIP & Status */}
      <div className="card-top-bar">
        <div className="card-header-left">
          <span className="ticket-id">{id}</span>
          <span className="experience-tag">{experienceType}</span>
          {isVIP && (
            <span className="badge-vip">
              <Crown size={12} /> VIP Recliner
            </span>
          )}
        </div>
        <span className={statusClass}>
          {status === 'Confirmed' && <CheckCircle2 size={13} />}
          {status === 'Checked-In' && <Ticket size={13} />}
          {status === 'Completed' && <Clock3 size={13} />}
          {status === 'Cancelled' && <XCircle size={13} />}
          {status}
        </span>
      </div>

      {/* Movie Title & Genre */}
      <div className="card-movie-section">
        <div className="movie-icon-box">
          <Film size={22} className="text-crimson" />
        </div>
        <div className="movie-info">
          <h3 className="movie-title">{movieTitle}</h3>
          <p className="movie-genre">{movieGenre}</p>
        </div>
      </div>

      {/* Show & Screen Details Grid */}
      <div className="card-details-grid">
        <div className="detail-item">
          <MapPin size={15} className="detail-icon" />
          <div>
            <span className="detail-label">Auditorium / Screen</span>
            <p className="detail-value">{theaterScreen}</p>
          </div>
        </div>

        <div className="detail-item">
          <Calendar size={15} className="detail-icon" />
          <div>
            <span className="detail-label">Show Date & Time</span>
            <p className="detail-value">{formatDate(showDate)}</p>
            <span className="time-tag">
              <Clock size={12} /> {showTime}
            </span>
          </div>
        </div>
      </div>

      {/* Seat Numbers & Customer Row */}
      <div className="card-seats-row">
        <div className="seats-list-wrapper">
          <span className="seats-label">Seats ({ticketCount}):</span>
          <div className="seats-chips-group">
            {seatNumbers.map((seat, i) => (
              <span key={i} className="seat-badge">
                {seat}
              </span>
            ))}
          </div>
        </div>
        <div className="ticket-price-box">
          <span className="total-price-label">Total Paid</span>
          <span className="total-price-value">${totalAmount ? totalAmount.toFixed(2) : (ticketCount * ticketPrice).toFixed(2)}</span>
        </div>
      </div>

      {/* Customer Info */}
      <div className="card-customer-meta">
        <div className="customer-info-left">
          <User size={13} className="text-muted" />
          <span className="customer-name">{customerName}</span>
          <span className="customer-phone">• {customerPhone}</span>
        </div>
        <span className={`payment-badge payment-${(paymentStatus || 'Paid').toLowerCase()}`}>
          {paymentStatus || 'Paid'}
        </span>
      </div>

      {/* Simulated Ticket Barcode Strip */}
      <div className="ticket-barcode-strip" title="Electronic Ticket Barcode">
        <div className="barcode-lines"></div>
        <span className="barcode-number">{id}-SEC-{experienceType.replace(/\s+/g, '')}</span>
      </div>

      {/* Card Actions Footer */}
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
            <option value="Checked-In">Checked-In</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="btn-group-actions">
          <button
            type="button"
            className="action-btn action-edit"
            onClick={() => onEdit(booking)}
            title="Edit Booking"
            aria-label="Edit Booking"
          >
            <Edit2 size={15} />
            <span>Edit</span>
          </button>
          <button
            type="button"
            className="action-btn action-delete"
            onClick={() => onDelete(id)}
            title="Cancel & Delete Ticket"
            aria-label="Cancel Ticket"
          >
            <Trash2 size={15} />
            <span>Cancel</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingCard;
