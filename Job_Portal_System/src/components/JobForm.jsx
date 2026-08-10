import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Edit3,
  Building2,
  MapPin,
  Globe,
  DollarSign,
  Users,
  Mail,
  Tag,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';
import {
  DEPARTMENTS,
  WORKPLACE_TYPES,
  JOB_TYPES,
  EXPERIENCE_LEVELS
} from '../services/api';

export const JobForm = ({
  onSubmit,
  onCancel,
  initialData = null,
  isSubmitting = false
}) => {
  const isEditing = Boolean(initialData && initialData.id);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    department: 'Engineering',
    location: 'San Francisco, CA',
    workplaceType: 'Remote',
    jobType: 'Full-Time',
    experienceLevel: 'Senior',
    salaryMin: 150000,
    salaryMax: 195000,
    salaryCurrency: 'USD',
    skillsInput: 'React, Node.js, TypeScript, PostgreSQL',
    description: '',
    contactEmail: 'careers@company.com',
    applicantsCount: 0,
    isFeatured: false,
    status: 'Active'
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      const skillsStr = Array.isArray(initialData.skillsRequired)
        ? initialData.skillsRequired.join(', ')
        : initialData.skillsRequired || '';

      setFormData({
        ...initialData,
        skillsInput: skillsStr,
        salaryMin: initialData.salaryMin || 120000,
        salaryMax: initialData.salaryMax || 160000,
        applicantsCount: initialData.applicantsCount || 0,
        isFeatured: Boolean(initialData.isFeatured)
      });
    }
  }, [initialData]);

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

    if (!formData.title.trim()) {
      newErrors.title = 'Job title is required.';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters.';
    }

    if (!formData.company.trim()) {
      newErrors.company = 'Company name is required.';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Job location or HQ is required.';
    }

    if (!formData.skillsInput.trim()) {
      newErrors.skillsInput = 'Please specify at least one required skill (comma-separated).';
    }

    if (formData.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail.trim())) {
      newErrors.contactEmail = 'Please provide a valid recruiter email address.';
    }

    if (Number(formData.salaryMin) < 0) {
      newErrors.salaryMin = 'Minimum salary cannot be negative.';
    }

    if (Number(formData.salaryMax) < Number(formData.salaryMin)) {
      newErrors.salaryMax = 'Maximum salary cannot be less than minimum salary.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const skillsArray = formData.skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      ...formData,
      title: formData.title.trim(),
      company: formData.company.trim(),
      location: formData.location.trim(),
      contactEmail: formData.contactEmail.trim(),
      description: formData.description.trim(),
      salaryMin: Number(formData.salaryMin),
      salaryMax: Number(formData.salaryMax),
      applicantsCount: Number(formData.applicantsCount) || 0,
      skillsRequired: skillsArray
    };
    delete payload.skillsInput;

    onSubmit(payload);
  };

  return (
    <div className="job-form-wrapper">
      <div className="form-card-header">
        <div className="form-header-title">
          {isEditing ? (
            <Edit3 className="header-icon text-primary-600" size={24} />
          ) : (
            <Briefcase className="header-icon text-primary-600" size={24} />
          )}
          <div>
            <h2 className="form-title">
              {isEditing ? 'Modify Job Opening' : 'Post New Job Opening'}
            </h2>
            <p className="form-subtitle">
              {isEditing
                ? `Updating job listing for ${initialData.title} at ${initialData.company} (${initialData.id})`
                : 'Create a new tech role posting and attract top-tier engineers, designers, and leaders.'}
            </p>
          </div>
        </div>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-close-modal" aria-label="Close">
            <X size={20} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="job-form" noValidate>
        {/* Section 1: Role & Company */}
        <div className="form-section">
          <div className="section-title-row">
            <Building2 size={16} className="section-icon" />
            <span className="section-title">1. Role & Company Overview</span>
          </div>

          <div className="form-grid">
            {/* Job Title */}
            <div className="form-group">
              <label htmlFor="title" className="form-label required">
                Job Title
              </label>
              <div className="input-with-icon">
                <Briefcase size={17} className="input-icon" />
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Senior Full-Stack Engineer"
                  className={`form-input ${errors.title ? 'input-error' : ''}`}
                />
              </div>
              {errors.title && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.title}
                </span>
              )}
            </div>

            {/* Company Name */}
            <div className="form-group">
              <label htmlFor="company" className="form-label required">
                Company Name
              </label>
              <div className="input-with-icon">
                <Building2 size={17} className="input-icon" />
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="e.g. Stripe, Linear, Vercel"
                  className={`form-input ${errors.company ? 'input-error' : ''}`}
                />
              </div>
              {errors.company && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.company}
                </span>
              )}
            </div>

            {/* Department */}
            <div className="form-group">
              <label htmlFor="department" className="form-label required">
                Department
              </label>
              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="form-select"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div className="form-group">
              <label htmlFor="location" className="form-label required">
                Location / HQ
              </label>
              <div className="input-with-icon">
                <MapPin size={17} className="input-icon" />
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. San Francisco, CA or Remote"
                  className={`form-input ${errors.location ? 'input-error' : ''}`}
                />
              </div>
              {errors.location && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.location}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Work Mode & Compensation */}
        <div className="form-section">
          <div className="section-title-row">
            <DollarSign size={16} className="section-icon" />
            <span className="section-title">2. Work Mode & Compensation</span>
          </div>

          <div className="form-grid">
            {/* Workplace Type */}
            <div className="form-group">
              <label htmlFor="workplaceType" className="form-label required">
                Workplace Mode
              </label>
              <select
                id="workplaceType"
                name="workplaceType"
                value={formData.workplaceType}
                onChange={handleChange}
                className="form-select"
              >
                {WORKPLACE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Job Type */}
            <div className="form-group">
              <label htmlFor="jobType" className="form-label required">
                Employment Type
              </label>
              <select
                id="jobType"
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                className="form-select"
              >
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Experience Level */}
            <div className="form-group">
              <label htmlFor="experienceLevel" className="form-label required">
                Seniority / Level
              </label>
              <select
                id="experienceLevel"
                name="experienceLevel"
                value={formData.experienceLevel}
                onChange={handleChange}
                className="form-select"
              >
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            {/* Recruiter Email */}
            <div className="form-group">
              <label htmlFor="contactEmail" className="form-label">
                Recruiter Contact Email
              </label>
              <div className="input-with-icon">
                <Mail size={17} className="input-icon" />
                <input
                  type="email"
                  id="contactEmail"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleChange}
                  placeholder="careers@company.com"
                  className={`form-input ${errors.contactEmail ? 'input-error' : ''}`}
                />
              </div>
              {errors.contactEmail && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.contactEmail}
                </span>
              )}
            </div>

            {/* Salary Min */}
            <div className="form-group">
              <label htmlFor="salaryMin" className="form-label">
                Min Annual Salary (USD)
              </label>
              <div className="input-with-icon">
                <DollarSign size={17} className="input-icon" />
                <input
                  type="number"
                  id="salaryMin"
                  name="salaryMin"
                  step="5000"
                  value={formData.salaryMin}
                  onChange={handleChange}
                  className={`form-input ${errors.salaryMin ? 'input-error' : ''}`}
                />
              </div>
              {errors.salaryMin && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.salaryMin}
                </span>
              )}
            </div>

            {/* Salary Max */}
            <div className="form-group">
              <label htmlFor="salaryMax" className="form-label">
                Max Annual Salary (USD)
              </label>
              <div className="input-with-icon">
                <DollarSign size={17} className="input-icon" />
                <input
                  type="number"
                  id="salaryMax"
                  name="salaryMax"
                  step="5000"
                  value={formData.salaryMax}
                  onChange={handleChange}
                  className={`form-input ${errors.salaryMax ? 'input-error' : ''}`}
                />
              </div>
              {errors.salaryMax && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.salaryMax}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Section 3: Skills & Job Description */}
        <div className="form-section">
          <div className="section-title-row">
            <Tag size={16} className="section-icon" />
            <span className="section-title">3. Skills & Role Details</span>
          </div>

          <div className="form-group full-width">
            <label htmlFor="skillsInput" className="form-label required">
              Key Skills & Technologies (Comma-Separated)
            </label>
            <div className="input-with-icon">
              <Tag size={17} className="input-icon" />
              <input
                type="text"
                id="skillsInput"
                name="skillsInput"
                value={formData.skillsInput}
                onChange={handleChange}
                placeholder="e.g. React, TypeScript, GraphQL, Kubernetes, Node.js"
                className={`form-input ${errors.skillsInput ? 'input-error' : ''}`}
              />
            </div>
            {errors.skillsInput && (
              <span className="error-text">
                <AlertCircle size={12} /> {errors.skillsInput}
              </span>
            )}
          </div>

          {/* Description */}
          <div className="form-group full-width">
            <label htmlFor="description" className="form-label">
              Role Overview & Impact
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Briefly describe the team, mission, core responsibilities, and expected outcomes..."
              className="form-textarea"
            ></textarea>
          </div>

          {/* Featured & Status Checkboxes */}
          <div className="flags-row">
            <label className="checkbox-container">
              <input
                type="checkbox"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleChange}
              />
              <span className="custom-checkbox"></span>
              <span className="checkbox-label font-bold text-primary-600">
                ✨ Featured Priority Job Opening
              </span>
            </label>

            {isEditing && (
              <div className="form-group inline-status-group">
                <label htmlFor="status" className="form-label">
                  Posting Status:
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="form-select inline-select"
                >
                  <option value="Active">Active</option>
                  <option value="Interviewing">Interviewing</option>
                  <option value="Filled">Filled</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Form Actions Bar */}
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
            id="submit-job-btn"
          >
            {isSubmitting ? (
              <>
                <span className="btn-spinner"></span>
                <span>Saving Opening...</span>
              </>
            ) : isEditing ? (
              <>
                <CheckCircle2 size={18} />
                <span>Update Job Opening</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>Publish Job Opening</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default JobForm;
