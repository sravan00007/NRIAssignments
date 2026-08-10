import React, { useState, useEffect } from 'react';
import {
  UtensilsCrossed,
  Edit3,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  Users,
  MapPin,
  Tag,
  FileText,
  AlertCircle,
  CheckCircle2,
  Crown,
  X,
  Sparkles
} from 'lucide-react';
import { OCCASIONS } from '../services/api';

const TIME_SLOTS = [
  '12:00 PM',
  '12:30 PM',
  '01:00 PM',
  '01:30 PM',
  '02:00 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
  '07:00 PM',
  '07:30 PM',
  '08:00 PM',
  '08:30 PM',
  '09:00 PM',
  '09:30 PM'
];

export const ReservationForm = ({
  onSubmit,
  onCancel,
  initialData = null,
  tableAreas = [],
  isSubmitting = false
}) => {
  const isEditing = Boolean(initialData && initialData.id);

  // Form State
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    guestCount: 2,
    tableArea: 'Main Dining Room',
    tableNumber: '',
    reservationDate: new Date().toISOString().split('T')[0],
    reservationTime: '07:30 PM',
    occasion: 'Casual Dining',
    specialRequests: '',
    isVIP: false,
    status: 'Confirmed'
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        guestCount: initialData.guestCount || 2,
        specialRequests: initialData.specialRequests || '',
        tableNumber: initialData.tableNumber || '',
        isVIP: Boolean(initialData.isVIP)
      });
    } else if (tableAreas.length > 0 && !formData.tableArea) {
      setFormData((prev) => ({ ...prev, tableArea: tableAreas[0].name }));
    }
  }, [initialData, tableAreas]);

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
      newErrors.customerName = 'Customer name must be at least 3 characters.';
    }

    if (!formData.customerPhone.trim()) {
      newErrors.customerPhone = 'Contact phone number is required.';
    } else if (!/^[0-9+()\-.\s]{7,20}$/.test(formData.customerPhone.trim())) {
      newErrors.customerPhone = 'Please enter a valid phone number.';
    }

    if (formData.customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail.trim())) {
      newErrors.customerEmail = 'Please provide a valid email format.';
    }

    if (!formData.guestCount || Number(formData.guestCount) < 1 || Number(formData.guestCount) > 20) {
      newErrors.guestCount = 'Party size must be between 1 and 20 guests.';
    }

    if (!formData.tableArea) {
      newErrors.tableArea = 'Dining area selection is required.';
    }

    if (!formData.reservationDate) {
      newErrors.reservationDate = 'Reservation date is required.';
    }

    if (!formData.reservationTime) {
      newErrors.reservationTime = 'Time slot is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...formData,
      customerName: formData.customerName.trim(),
      customerPhone: formData.customerPhone.trim(),
      customerEmail: formData.customerEmail.trim(),
      guestCount: Number(formData.guestCount),
      specialRequests: formData.specialRequests.trim(),
      tableNumber: formData.tableNumber.trim()
    };

    onSubmit(payload);
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="reservation-form-wrapper">
      <div className="form-card-header">
        <div className="form-header-title">
          {isEditing ? (
            <Edit3 className="header-icon text-gold" size={24} />
          ) : (
            <UtensilsCrossed className="header-icon text-gold" size={24} />
          )}
          <div>
            <h2 className="form-title">
              {isEditing ? 'Modify Table Reservation' : 'Reserve a Dining Table'}
            </h2>
            <p className="form-subtitle">
              {isEditing
                ? `Updating reservation details for ${initialData.customerName} (${initialData.id})`
                : 'Fill in guest details and table preferences to secure your dining reservation.'}
            </p>
          </div>
        </div>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-close-modal" aria-label="Close">
            <X size={20} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="reservation-form" noValidate>
        {/* Section 1: Guest Information */}
        <div className="form-section">
          <div className="section-title-row">
            <User size={16} className="section-icon" />
            <span className="section-title">1. Guest Contact Details</span>
          </div>

          <div className="form-grid">
            {/* Customer Name */}
            <div className="form-group full-width">
              <label htmlFor="customerName" className="form-label required">
                Primary Guest Name
              </label>
              <div className="input-with-icon">
                <User size={17} className="input-icon" />
                <input
                  type="text"
                  id="customerName"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  placeholder="e.g. Lorde Sterling"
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
                Confirmation Email <span className="label-optional">(Optional)</span>
              </label>
              <div className="input-with-icon">
                <Mail size={17} className="input-icon" />
                <input
                  type="email"
                  id="customerEmail"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleChange}
                  placeholder="guest@example.com"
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

        {/* Section 2: Table & Seating Preferences */}
        <div className="form-section">
          <div className="section-title-row">
            <MapPin size={16} className="section-icon" />
            <span className="section-title">2. Seating & Schedule</span>
          </div>

          <div className="form-grid">
            {/* Party Size */}
            <div className="form-group">
              <label htmlFor="guestCount" className="form-label required">
                Party Size (Guests)
              </label>
              <div className="input-with-icon">
                <Users size={17} className="input-icon" />
                <input
                  type="number"
                  id="guestCount"
                  name="guestCount"
                  min="1"
                  max="20"
                  value={formData.guestCount}
                  onChange={handleChange}
                  className={`form-input ${errors.guestCount ? 'input-error' : ''}`}
                />
              </div>
              {errors.guestCount && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.guestCount}
                </span>
              )}
            </div>

            {/* Table Area */}
            <div className="form-group">
              <label htmlFor="tableArea" className="form-label required">
                Dining Area & Ambience
              </label>
              <select
                id="tableArea"
                name="tableArea"
                value={formData.tableArea}
                onChange={handleChange}
                className={`form-select ${errors.tableArea ? 'input-error' : ''}`}
              >
                {tableAreas.map((area) => (
                  <option key={area.id} value={area.name}>
                    {area.name} ({area.capacity})
                  </option>
                ))}
              </select>
              {errors.tableArea && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.tableArea}
                </span>
              )}
            </div>

            {/* Date */}
            <div className="form-group">
              <label htmlFor="reservationDate" className="form-label required">
                Reservation Date
              </label>
              <div className="input-with-icon">
                <Calendar size={17} className="input-icon" />
                <input
                  type="date"
                  id="reservationDate"
                  name="reservationDate"
                  min={todayStr}
                  value={formData.reservationDate}
                  onChange={handleChange}
                  className={`form-input ${errors.reservationDate ? 'input-error' : ''}`}
                />
              </div>
              {errors.reservationDate && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.reservationDate}
                </span>
              )}
            </div>

            {/* Time Slot */}
            <div className="form-group">
              <label htmlFor="reservationTime" className="form-label required">
                Time Slot
              </label>
              <div className="input-with-icon">
                <Clock size={17} className="input-icon" />
                <select
                  id="reservationTime"
                  name="reservationTime"
                  value={formData.reservationTime}
                  onChange={handleChange}
                  className={`form-select ${errors.reservationTime ? 'input-error' : ''}`}
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
              {errors.reservationTime && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.reservationTime}
                </span>
              )}
            </div>

            {/* Occasion */}
            <div className="form-group">
              <label htmlFor="occasion" className="form-label">
                Dining Occasion
              </label>
              <select
                id="occasion"
                name="occasion"
                value={formData.occasion}
                onChange={handleChange}
                className="form-select"
              >
                {OCCASIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ}
                  </option>
                ))}
              </select>
            </div>

            {/* Table Number / Tag */}
            <div className="form-group">
              <label htmlFor="tableNumber" className="form-label">
                Table # / Location <span className="label-optional">(Optional)</span>
              </label>
              <input
                type="text"
                id="tableNumber"
                name="tableNumber"
                value={formData.tableNumber}
                onChange={handleChange}
                placeholder="e.g. Table R-04, Window Seat"
                className="form-input"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Special Requests & VIP Flag */}
        <div className="form-section">
          <div className="section-title-row">
            <FileText size={16} className="section-icon" />
            <span className="section-title">3. Dietary Needs & Special Requests</span>
          </div>

          <div className="form-group full-width">
            <label htmlFor="specialRequests" className="form-label">
              Special Requests, Allergies, or Seating Preferences
            </label>
            <textarea
              id="specialRequests"
              name="specialRequests"
              rows={3}
              value={formData.specialRequests}
              onChange={handleChange}
              placeholder="e.g. Birthday cake presentation, peanut allergy, quiet corner table, high chair required..."
              className="form-textarea"
            />
          </div>

          <div className="flags-row">
            <label className="checkbox-container">
              <input
                type="checkbox"
                name="isVIP"
                checked={formData.isVIP}
                onChange={handleChange}
              />
              <span className="custom-checkbox"></span>
              <span className="checkbox-label font-bold text-gold">
                👑 Mark as VIP / Priority Guest Reservation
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
                  <option value="Seated">Seated</option>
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
            id="submit-reservation-btn"
          >
            {isSubmitting ? (
              <>
                <span className="btn-spinner"></span>
                <span>Confirming Table...</span>
              </>
            ) : isEditing ? (
              <>
                <CheckCircle2 size={18} />
                <span>Update Reservation</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>Confirm Table Booking</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReservationForm;
