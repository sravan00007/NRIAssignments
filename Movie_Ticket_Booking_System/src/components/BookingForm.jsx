import React, { useState, useEffect } from 'react';
import {
  Film,
  Edit3,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  Ticket,
  MapPin,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Crown,
  X,
  Sparkles
} from 'lucide-react';
import { SCREENS } from '../services/api';

const SHOW_TIMES = [
  '10:30 AM',
  '01:15 PM',
  '04:00 PM',
  '06:45 PM',
  '08:30 PM',
  '10:15 PM',
  '11:45 PM'
];

const SEAT_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const SEAT_COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const BookingForm = ({
  onSubmit,
  onCancel,
  initialData = null,
  movies = [],
  isSubmitting = false
}) => {
  const isEditing = Boolean(initialData && initialData.id);

  // Form State
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    movieTitle: '',
    movieGenre: 'Drama / Biopic',
    theaterScreen: 'Screen 1 (IMAX 70mm)',
    experienceType: 'IMAX 3D',
    showDate: new Date().toISOString().split('T')[0],
    showTime: '07:30 PM',
    seatNumbers: ['F-10', 'F-11'],
    ticketCount: 2,
    ticketPrice: 20.00,
    paymentStatus: 'Paid',
    isVIP: false,
    status: 'Confirmed'
  });

  const [errors, setErrors] = useState({});

  // Initialize or populate data
  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        seatNumbers: Array.isArray(initialData.seatNumbers)
          ? initialData.seatNumbers
          : (initialData.seatNumbers || '').split(',').map((s) => s.trim()).filter(Boolean),
        ticketCount: initialData.ticketCount || 1,
        ticketPrice: initialData.ticketPrice || 18.00,
        isVIP: Boolean(initialData.isVIP)
      });
    } else if (movies.length > 0 && !formData.movieTitle) {
      const firstMovie = movies[0];
      setFormData((prev) => ({
        ...prev,
        movieTitle: firstMovie.title,
        movieGenre: firstMovie.genre,
        experienceType: firstMovie.experience || 'IMAX 3D',
        ticketPrice: firstMovie.basePrice || 20.00
      }));
    }
  }, [initialData, movies]);

  // Handle movie selection change
  const handleMovieChange = (title) => {
    const selected = movies.find((m) => m.title === title);
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        movieTitle: selected.title,
        movieGenre: selected.genre,
        experienceType: selected.experience || 'Standard 2D',
        ticketPrice: selected.basePrice || 18.00
      }));
    } else {
      setFormData((prev) => ({ ...prev, movieTitle: title }));
    }

    if (errors.movieTitle) {
      setErrors((prev) => ({ ...prev, movieTitle: null }));
    }
  };

  // Toggle seat selection
  const handleToggleSeat = (seatId) => {
    let updatedSeats = [...formData.seatNumbers];
    if (updatedSeats.includes(seatId)) {
      updatedSeats = updatedSeats.filter((s) => s !== seatId);
    } else {
      if (updatedSeats.length >= 10) {
        alert('You can select a maximum of 10 seats per booking.');
        return;
      }
      updatedSeats.push(seatId);
    }

    const count = Math.max(1, updatedSeats.length);
    setFormData((prev) => ({
      ...prev,
      seatNumbers: updatedSeats,
      ticketCount: count
    }));

    if (errors.seatNumbers) {
      setErrors((prev) => ({ ...prev, seatNumbers: null }));
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Customer full name is required.';
    } else if (formData.customerName.trim().length < 3) {
      newErrors.customerName = 'Name must be at least 3 characters.';
    }

    if (!formData.customerPhone.trim()) {
      newErrors.customerPhone = 'Contact phone number is required.';
    } else if (!/^[0-9+()\-.\s]{7,20}$/.test(formData.customerPhone.trim())) {
      newErrors.customerPhone = 'Please enter a valid phone number.';
    }

    if (formData.customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail.trim())) {
      newErrors.customerEmail = 'Please provide a valid email format.';
    }

    if (!formData.movieTitle) {
      newErrors.movieTitle = 'Movie selection is required.';
    }

    if (!formData.theaterScreen) {
      newErrors.theaterScreen = 'Auditorium screen selection is required.';
    }

    if (!formData.showDate) {
      newErrors.showDate = 'Show date is required.';
    }

    if (!formData.showTime) {
      newErrors.showTime = 'Show timing is required.';
    }

    if (!formData.seatNumbers || formData.seatNumbers.length === 0) {
      newErrors.seatNumbers = 'Please select at least 1 cinema seat.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const count = Number(formData.ticketCount) || formData.seatNumbers.length;
    const price = Number(formData.ticketPrice) || 18.00;
    const total = parseFloat((count * price).toFixed(2));

    const payload = {
      ...formData,
      customerName: formData.customerName.trim(),
      customerPhone: formData.customerPhone.trim(),
      customerEmail: formData.customerEmail.trim(),
      ticketCount: count,
      ticketPrice: price,
      totalAmount: total
    };

    onSubmit(payload);
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const calculatedTotal = (formData.ticketCount * formData.ticketPrice).toFixed(2);

  return (
    <div className="booking-form-wrapper">
      <div className="form-card-header">
        <div className="form-header-title">
          {isEditing ? (
            <Edit3 className="header-icon text-crimson" size={24} />
          ) : (
            <Ticket className="header-icon text-crimson" size={24} />
          )}
          <div>
            <h2 className="form-title">
              {isEditing ? 'Modify Movie Booking' : 'Book Movie Tickets'}
            </h2>
            <p className="form-subtitle">
              {isEditing
                ? `Updating ticket details for ${initialData.customerName} (${initialData.id})`
                : 'Select blockbuster movie, auditorium screen, showtime, and reserve your seats.'}
            </p>
          </div>
        </div>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-close-modal" aria-label="Close">
            <X size={20} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="booking-form" noValidate>
        {/* Section 1: Customer Contact */}
        <div className="form-section">
          <div className="section-title-row">
            <User size={16} className="section-icon" />
            <span className="section-title">1. Customer Contact Details</span>
          </div>

          <div className="form-grid">
            {/* Customer Name */}
            <div className="form-group full-width">
              <label htmlFor="customerName" className="form-label required">
                Full Name
              </label>
              <div className="input-with-icon">
                <User size={17} className="input-icon" />
                <input
                  type="text"
                  id="customerName"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  placeholder="e.g. Christopher Nolan"
                  className={`form-input ${errors.customerName ? 'input-error' : ''}`}
                />
              </div>
              {errors.customerName && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.customerName}
                </span>
              )}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label htmlFor="customerPhone" className="form-label required">
                Contact Phone
              </label>
              <div className="input-with-icon">
                <Phone size={17} className="input-icon" />
                <input
                  type="tel"
                  id="customerPhone"
                  name="customerPhone"
                  value={formData.customerPhone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                  className={`form-input ${errors.customerPhone ? 'input-error' : ''}`}
                />
              </div>
              {errors.customerPhone && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.customerPhone}
                </span>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label htmlFor="customerEmail" className="form-label">
                E-Ticket Email <span className="label-optional">(Optional)</span>
              </label>
              <div className="input-with-icon">
                <Mail size={17} className="input-icon" />
                <input
                  type="email"
                  id="customerEmail"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleChange}
                  placeholder="tickets@cinema.com"
                  className={`form-input ${errors.customerEmail ? 'input-error' : ''}`}
                />
              </div>
              {errors.customerEmail && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.customerEmail}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Movie, Screen & Showtime */}
        <div className="form-section">
          <div className="section-title-row">
            <Film size={16} className="section-icon" />
            <span className="section-title">2. Movie & Showtime Selection</span>
          </div>

          <div className="form-grid">
            {/* Movie Title */}
            <div className="form-group full-width">
              <label htmlFor="movieTitle" className="form-label required">
                Now Showing Blockbuster
              </label>
              <select
                id="movieTitle"
                name="movieTitle"
                value={formData.movieTitle}
                onChange={(e) => handleMovieChange(e.target.value)}
                className={`form-select ${errors.movieTitle ? 'input-error' : ''}`}
              >
                {movies.map((m) => (
                  <option key={m.id} value={m.title}>
                    {m.title} — {m.genre} ({m.experience}, ⭐ {m.rating}, ${m.basePrice.toFixed(2)})
                  </option>
                ))}
              </select>
              {errors.movieTitle && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.movieTitle}
                </span>
              )}
            </div>

            {/* Screen */}
            <div className="form-group">
              <label htmlFor="theaterScreen" className="form-label required">
                Auditorium / Screen
              </label>
              <select
                id="theaterScreen"
                name="theaterScreen"
                value={formData.theaterScreen}
                onChange={handleChange}
                className="form-select"
              >
                {SCREENS.map((screen) => (
                  <option key={screen} value={screen}>
                    {screen}
                  </option>
                ))}
              </select>
            </div>

            {/* Experience Type */}
            <div className="form-group">
              <label htmlFor="experienceType" className="form-label required">
                Format / Experience
              </label>
              <select
                id="experienceType"
                name="experienceType"
                value={formData.experienceType}
                onChange={handleChange}
                className="form-select"
              >
                <option value="IMAX 3D">IMAX 3D</option>
                <option value="Dolby Cinema">Dolby Cinema</option>
                <option value="Standard 2D">Standard 2D</option>
                <option value="VIP Lounge">VIP Lounge</option>
                <option value="4DX">4DX Experience</option>
              </select>
            </div>

            {/* Show Date */}
            <div className="form-group">
              <label htmlFor="showDate" className="form-label required">
                Show Date
              </label>
              <div className="input-with-icon">
                <Calendar size={17} className="input-icon" />
                <input
                  type="date"
                  id="showDate"
                  name="showDate"
                  min={todayStr}
                  value={formData.showDate}
                  onChange={handleChange}
                  className={`form-input ${errors.showDate ? 'input-error' : ''}`}
                />
              </div>
              {errors.showDate && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.showDate}
                </span>
              )}
            </div>

            {/* Show Time */}
            <div className="form-group">
              <label htmlFor="showTime" className="form-label required">
                Show Time
              </label>
              <div className="input-with-icon">
                <Clock size={17} className="input-icon" />
                <select
                  id="showTime"
                  name="showTime"
                  value={formData.showTime}
                  onChange={handleChange}
                  className="form-select"
                >
                  {SHOW_TIMES.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Interactive Seat Selector */}
        <div className="form-section">
          <div className="section-title-row">
            <Ticket size={16} className="section-icon" />
            <span className="section-title">3. Cinema Seat Selection (Rows A-H)</span>
          </div>

          <div className="cinema-screen-indicator">
            <div className="screen-curve"></div>
            <span className="screen-label">ALL EYES THIS WAY — CINEMA SCREEN</span>
          </div>

          {/* Seat Grid Map */}
          <div className="interactive-seat-map">
            {SEAT_ROWS.map((row) => (
              <div key={row} className="seat-row-layout">
                <span className="row-label">{row}</span>
                <div className="row-seats-group">
                  {SEAT_COLS.map((col) => {
                    const seatId = `${row}-${col < 10 ? '0' + col : col}`;
                    const isSelected = formData.seatNumbers.includes(seatId);
                    return (
                      <button
                        key={seatId}
                        type="button"
                        onClick={() => handleToggleSeat(seatId)}
                        className={`seat-btn ${isSelected ? 'seat-selected' : ''}`}
                        title={`Seat ${seatId}`}
                        aria-label={`Seat ${seatId}`}
                      >
                        {col}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="seat-legend-row">
            <div className="legend-item">
              <span className="legend-box seat-available"></span> Available
            </div>
            <div className="legend-item">
              <span className="legend-box seat-selected"></span> Selected ({formData.seatNumbers.length})
            </div>
            <div className="legend-item">
              <span className="legend-box seat-vip"></span> VIP Recliner
            </div>
          </div>

          {errors.seatNumbers && (
            <span className="error-text">
              <AlertCircle size={12} /> {errors.seatNumbers}
            </span>
          )}

          {/* Selected Seats summary & price calculator */}
          <div className="pricing-summary-card">
            <div className="pricing-left">
              <span className="summary-label">Selected Seats ({formData.seatNumbers.length}):</span>
              <div className="selected-chips-row">
                {formData.seatNumbers.length > 0 ? (
                  formData.seatNumbers.map((seat) => (
                    <span key={seat} className="selected-seat-chip">
                      {seat}
                    </span>
                  ))
                ) : (
                  <span className="text-muted text-sm">No seats chosen yet</span>
                )}
              </div>
            </div>
            <div className="pricing-right">
              <span className="summary-label">Price: ${formData.ticketPrice.toFixed(2)} / seat</span>
              <span className="summary-total">${calculatedTotal} USD</span>
            </div>
          </div>

          {/* VIP & Status Flags */}
          <div className="flags-row">
            <label className="checkbox-container">
              <input
                type="checkbox"
                name="isVIP"
                checked={formData.isVIP}
                onChange={handleChange}
              />
              <span className="custom-checkbox"></span>
              <span className="checkbox-label font-bold text-crimson">
                👑 VIP Recliner & Concession Combo Access
              </span>
            </label>

            {isEditing && (
              <div className="form-group inline-status-group">
                <label htmlFor="status" className="form-label">
                  Status:
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="form-select inline-select"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Checked-In">Checked-In</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Form Actions Footer */}
        <div className="form-actions-bar">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-secondary"
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
            id="submit-booking-btn"
          >
            {isSubmitting ? (
              <>
                <span className="btn-spinner"></span>
                <span>Processing Tickets...</span>
              </>
            ) : isEditing ? (
              <>
                <CheckCircle2 size={18} />
                <span>Update Booking</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>Confirm & Pay (${calculatedTotal})</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;
