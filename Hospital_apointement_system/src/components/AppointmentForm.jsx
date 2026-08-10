import React, { useState, useEffect } from 'react';
import {
  UserPlus,
  Edit3,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  Stethoscope,
  FileText,
  AlertCircle,
  CheckCircle2,
  X,
  Sparkles
} from 'lucide-react';

const TIME_SLOTS = [
  '08:30 AM',
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM'
];

export const AppointmentForm = ({
  onSubmit,
  onCancel,
  initialData = null,
  departments = [],
  isSubmitting = false
}) => {
  const isEditing = Boolean(initialData && initialData.id);

  // Form State
  const [formData, setFormData] = useState({
    patientName: '',
    patientAge: '',
    patientGender: 'Male',
    patientPhone: '',
    patientEmail: '',
    departmentId: '',
    departmentName: '',
    doctorId: '',
    doctorName: '',
    appointmentDate: new Date().toISOString().split('T')[0],
    appointmentTime: '09:00 AM',
    reason: '',
    isEmergency: false,
    status: 'Scheduled'
  });

  const [errors, setErrors] = useState({});
  const [availableDoctors, setAvailableDoctors] = useState([]);

  // Initialize or populate data when initialData or departments change
  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        patientAge: initialData.patientAge || '',
        reason: initialData.reason || '',
        isEmergency: Boolean(initialData.isEmergency)
      });
      // Find doctors for existing department
      const dept = departments.find((d) => d.id === initialData.departmentId);
      if (dept) {
        setAvailableDoctors(dept.doctors || []);
      }
    } else if (departments.length > 0 && !formData.departmentId) {
      // Set default department and first doctor
      const firstDept = departments[0];
      setFormData((prev) => ({
        ...prev,
        departmentId: firstDept.id,
        departmentName: firstDept.name,
        doctorId: firstDept.doctors[0]?.id || '',
        doctorName: firstDept.doctors[0]?.name || ''
      }));
      setAvailableDoctors(firstDept.doctors || []);
    }
  }, [initialData, departments]);

  // Handle department change -> updates available doctors list
  const handleDepartmentChange = (deptId) => {
    const selectedDept = departments.find((d) => d.id === deptId);
    if (selectedDept) {
      const firstDoc = selectedDept.doctors[0];
      setFormData((prev) => ({
        ...prev,
        departmentId: selectedDept.id,
        departmentName: selectedDept.name,
        doctorId: firstDoc ? firstDoc.id : '',
        doctorName: firstDoc ? firstDoc.name : ''
      }));
      setAvailableDoctors(selectedDept.doctors || []);
    }
    if (errors.departmentId) {
      setErrors((prev) => ({ ...prev, departmentId: null }));
    }
  };

  // Handle doctor change
  const handleDoctorChange = (docId) => {
    const doc = availableDoctors.find((d) => d.id === docId);
    setFormData((prev) => ({
      ...prev,
      doctorId: docId,
      doctorName: doc ? doc.name : ''
    }));
    if (errors.doctorId) {
      setErrors((prev) => ({ ...prev, doctorId: null }));
    }
  };

  // Universal input change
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

  // Validation rules
  const validate = () => {
    const newErrors = {};

    if (!formData.patientName.trim()) {
      newErrors.patientName = 'Patient full name is required.';
    } else if (formData.patientName.trim().length < 3) {
      newErrors.patientName = 'Name must be at least 3 characters.';
    }

    if (!formData.patientAge || Number(formData.patientAge) <= 0 || Number(formData.patientAge) > 120) {
      newErrors.patientAge = 'Please enter a valid age (1-120).';
    }

    if (!formData.patientPhone.trim()) {
      newErrors.patientPhone = 'Contact phone number is required.';
    } else if (!/^[0-9+()\-.\s]{7,20}$/.test(formData.patientPhone.trim())) {
      newErrors.patientPhone = 'Please enter a valid contact phone number.';
    }

    if (formData.patientEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.patientEmail.trim())) {
      newErrors.patientEmail = 'Please provide a valid email format.';
    }

    if (!formData.departmentId) {
      newErrors.departmentId = 'Clinical department selection is required.';
    }

    if (!formData.doctorId) {
      newErrors.doctorId = 'Attending doctor selection is required.';
    }

    if (!formData.appointmentDate) {
      newErrors.appointmentDate = 'Appointment date is required.';
    }

    if (!formData.appointmentTime) {
      newErrors.appointmentTime = 'Time slot is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    const payload = {
      ...formData,
      patientName: formData.patientName.trim(),
      patientAge: Number(formData.patientAge),
      patientPhone: formData.patientPhone.trim(),
      patientEmail: formData.patientEmail.trim(),
      reason: formData.reason.trim()
    };

    onSubmit(payload);
  };

  // Get minimum date for input (today)
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="appointment-form-wrapper">
      <div className="form-card-header">
        <div className="form-header-title">
          {isEditing ? <Edit3 className="header-icon text-cyan" size={22} /> : <UserPlus className="header-icon text-cyan" size={22} />}
          <div>
            <h2 className="form-title">{isEditing ? 'Modify Appointment' : 'Book New Appointment'}</h2>
            <p className="form-subtitle">
              {isEditing
                ? `Updating appointment records for ${initialData.patientName} (${initialData.id})`
                : 'Fill in patient clinical information to reserve a doctor slot.'}
            </p>
          </div>
        </div>
        {isEditing && onCancel && (
          <button type="button" onClick={onCancel} className="btn-close-modal" aria-label="Close">
            <X size={20} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="appointment-form" noValidate>
        {/* Section 1: Patient Personal Information */}
        <div className="form-section">
          <div className="section-title-row">
            <User size={16} className="section-icon" />
            <span className="section-title">1. Patient Information</span>
          </div>

          <div className="form-grid">
            {/* Patient Name */}
            <div className="form-group full-width">
              <label htmlFor="patientName" className="form-label required">
                Patient Full Name
              </label>
              <div className="input-with-icon">
                <User size={17} className="input-icon" />
                <input
                  type="text"
                  id="patientName"
                  name="patientName"
                  value={formData.patientName}
                  onChange={handleChange}
                  placeholder="e.g. Johnathan Miller"
                  className={`form-input ${errors.patientName ? 'input-error' : ''}`}
                />
              </div>
              {errors.patientName && <span className="error-text"><AlertCircle size={12} /> {errors.patientName}</span>}
            </div>

            {/* Age */}
            <div className="form-group">
              <label htmlFor="patientAge" className="form-label required">
                Age
              </label>
              <input
                type="number"
                id="patientAge"
                name="patientAge"
                min="1"
                max="120"
                value={formData.patientAge}
                onChange={handleChange}
                placeholder="e.g. 34"
                className={`form-input ${errors.patientAge ? 'input-error' : ''}`}
              />
              {errors.patientAge && <span className="error-text"><AlertCircle size={12} /> {errors.patientAge}</span>}
            </div>

            {/* Gender */}
            <div className="form-group">
              <label htmlFor="patientGender" className="form-label required">
                Gender
              </label>
              <select
                id="patientGender"
                name="patientGender"
                value={formData.patientGender}
                onChange={handleChange}
                className="form-select"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other / Non-binary</option>
              </select>
            </div>

            {/* Phone */}
            <div className="form-group">
              <label htmlFor="patientPhone" className="form-label required">
                Phone Number
              </label>
              <div className="input-with-icon">
                <Phone size={17} className="input-icon" />
                <input
                  type="tel"
                  id="patientPhone"
                  name="patientPhone"
                  value={formData.patientPhone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                  className={`form-input ${errors.patientPhone ? 'input-error' : ''}`}
                />
              </div>
              {errors.patientPhone && <span className="error-text"><AlertCircle size={12} /> {errors.patientPhone}</span>}
            </div>

            {/* Email */}
            <div className="form-group">
              <label htmlFor="patientEmail" className="form-label">
                Email Address <span className="label-optional">(Optional)</span>
              </label>
              <div className="input-with-icon">
                <Mail size={17} className="input-icon" />
                <input
                  type="email"
                  id="patientEmail"
                  name="patientEmail"
                  value={formData.patientEmail}
                  onChange={handleChange}
                  placeholder="patient@example.com"
                  className={`form-input ${errors.patientEmail ? 'input-error' : ''}`}
                />
              </div>
              {errors.patientEmail && <span className="error-text"><AlertCircle size={12} /> {errors.patientEmail}</span>}
            </div>
          </div>
        </div>

        {/* Section 2: Clinical & Doctor Assignment */}
        <div className="form-section">
          <div className="section-title-row">
            <Stethoscope size={16} className="section-icon" />
            <span className="section-title">2. Department & Doctor Assignment</span>
          </div>

          <div className="form-grid">
            {/* Department */}
            <div className="form-group">
              <label htmlFor="departmentId" className="form-label required">
                Department
              </label>
              <select
                id="departmentId"
                name="departmentId"
                value={formData.departmentId}
                onChange={(e) => handleDepartmentChange(e.target.value)}
                className={`form-select ${errors.departmentId ? 'input-error' : ''}`}
              >
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
              {errors.departmentId && <span className="error-text"><AlertCircle size={12} /> {errors.departmentId}</span>}
            </div>

            {/* Doctor */}
            <div className="form-group">
              <label htmlFor="doctorId" className="form-label required">
                Doctor
              </label>
              <select
                id="doctorId"
                name="doctorId"
                value={formData.doctorId}
                onChange={(e) => handleDoctorChange(e.target.value)}
                className={`form-select ${errors.doctorId ? 'input-error' : ''}`}
              >
                {availableDoctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} ({doc.title})
                  </option>
                ))}
              </select>
              {errors.doctorId && <span className="error-text"><AlertCircle size={12} /> {errors.doctorId}</span>}
            </div>

            {/* Date */}
            <div className="form-group">
              <label htmlFor="appointmentDate" className="form-label required">
                Appointment Date
              </label>
              <div className="input-with-icon">
                <Calendar size={17} className="input-icon" />
                <input
                  type="date"
                  id="appointmentDate"
                  name="appointmentDate"
                  min={todayStr}
                  value={formData.appointmentDate}
                  onChange={handleChange}
                  className={`form-input ${errors.appointmentDate ? 'input-error' : ''}`}
                />
              </div>
              {errors.appointmentDate && <span className="error-text"><AlertCircle size={12} /> {errors.appointmentDate}</span>}
            </div>

            {/* Time Slot */}
            <div className="form-group">
              <label htmlFor="appointmentTime" className="form-label required">
                Time Slot
              </label>
              <div className="input-with-icon">
                <Clock size={17} className="input-icon" />
                <select
                  id="appointmentTime"
                  name="appointmentTime"
                  value={formData.appointmentTime}
                  onChange={handleChange}
                  className={`form-select ${errors.appointmentTime ? 'input-error' : ''}`}
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
              {errors.appointmentTime && <span className="error-text"><AlertCircle size={12} /> {errors.appointmentTime}</span>}
            </div>
          </div>
        </div>

        {/* Section 3: Visit Notes & Emergency Flag */}
        <div className="form-section">
          <div className="section-title-row">
            <FileText size={16} className="section-icon" />
            <span className="section-title">3. Clinical Notes & Flags</span>
          </div>

          <div className="form-group full-width">
            <label htmlFor="reason" className="form-label">
              Reason for Visit / Symptoms
            </label>
            <textarea
              id="reason"
              name="reason"
              rows={3}
              value={formData.reason}
              onChange={handleChange}
              placeholder="Describe symptoms, medical history notes, or consultation purpose..."
              className="form-textarea"
            />
          </div>

          <div className="flags-row">
            <label className="checkbox-container">
              <input
                type="checkbox"
                name="isEmergency"
                checked={formData.isEmergency}
                onChange={handleChange}
              />
              <span className="custom-checkbox"></span>
              <span className="checkbox-label font-bold text-rose">
                🚨 Mark as High-Priority / Emergency Visit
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
                  <option value="Scheduled">Scheduled</option>
                  <option value="In-Progress">In-Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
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
            id="submit-appointment-btn"
          >
            {isSubmitting ? (
              <>
                <span className="btn-spinner"></span>
                <span>Saving...</span>
              </>
            ) : isEditing ? (
              <>
                <CheckCircle2 size={18} />
                <span>Update Appointment</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>Confirm & Book Slot</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AppointmentForm;
