import React from 'react';
import {
  Building2,
  MapPin,
  Briefcase,
  DollarSign,
  Users,
  Clock,
  Sparkles,
  CheckCircle2,
  Clock3,
  CheckCheck,
  Archive,
  Edit2,
  Trash2,
  Globe,
  Tag,
  Mail
} from 'lucide-react';

export const JobCard = ({ job, onEdit, onDelete, onStatusChange }) => {
  const {
    id,
    title,
    company,
    department,
    location,
    workplaceType,
    jobType,
    experienceLevel,
    salaryMin,
    salaryMax,
    salaryCurrency = 'USD',
    skillsRequired = [],
    description,
    contactEmail,
    applicantsCount = 0,
    isFeatured = false,
    status = 'Active'
  } = job;

  // Format salary display (e.g. $185k - $230k)
  const formatSalary = (min, max) => {
    if (!min && !max) return 'Competitive';
    const minK = min >= 1000 ? `${Math.round(min / 1000)}k` : min;
    const maxK = max >= 1000 ? `${Math.round(max / 1000)}k` : max;
    return `$${minK} - $${maxK} / yr`;
  };

  // Get initial for company monogram
  const companyInitial = company ? company.charAt(0).toUpperCase() : 'C';

  const statusClass = `status-badge status-${status.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

  return (
    <div className={`job-posting-card ${isFeatured ? 'featured-job-card' : ''}`}>
      {/* Top Bar: Company Monogram, Title, Featured Badge & Status */}
      <div className="card-top-bar">
        <div className="company-brand-group">
          <div className="company-logo-badge">
            <span>{companyInitial}</span>
          </div>
          <div className="job-title-group">
            <div className="job-title-row">
              <h3 className="job-card-title">{title}</h3>
              {isFeatured && (
                <span className="badge-featured" title="Featured Priority Job Opening">
                  <Sparkles size={12} /> Featured
                </span>
              )}
            </div>
            <div className="company-meta-row">
              <span className="company-name">{company}</span>
              <span className="meta-separator">•</span>
              <span className="department-tag">{department}</span>
            </div>
          </div>
        </div>

        <span className={statusClass}>
          {status === 'Active' && <CheckCircle2 size={13} />}
          {status === 'Interviewing' && <Clock3 size={13} />}
          {status === 'Filled' && <CheckCheck size={13} />}
          {status === 'Archived' && <Archive size={13} />}
          {status}
        </span>
      </div>

      {/* Description Snippet */}
      {description && (
        <p className="job-description-snippet">{description}</p>
      )}

      {/* Badges / Pill Tags Grid */}
      <div className="job-meta-chips-row">
        <span className="meta-chip chip-workplace">
          <Globe size={13} /> {workplaceType}
        </span>
        <span className="meta-chip chip-location">
          <MapPin size={13} /> {location}
        </span>
        <span className="meta-chip chip-type">
          <Briefcase size={13} /> {jobType}
        </span>
        <span className="meta-chip chip-exp">
          <Clock size={13} /> {experienceLevel}
        </span>
        <span className="meta-chip chip-salary">
          <DollarSign size={13} /> {formatSalary(salaryMin, salaryMax)}
        </span>
      </div>

      {/* Skills Required Tags */}
      {skillsRequired && skillsRequired.length > 0 && (
        <div className="job-skills-container">
          <span className="skills-label">Skills:</span>
          <div className="skills-tags-group">
            {skillsRequired.map((skill, index) => (
              <span key={index} className="skill-pill">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Candidate / Applicants & Recruiter Email */}
      <div className="job-applicant-footer-row">
        <div className="applicants-count-tag">
          <Users size={14} className="text-primary-600" />
          <span><strong>{applicantsCount}</strong> Candidates Applied</span>
        </div>
        {contactEmail && (
          <div className="recruiter-email-tag" title={contactEmail}>
            <Mail size={13} />
            <span>{contactEmail}</span>
          </div>
        )}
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
            <option value="Active">Active</option>
            <option value="Interviewing">Interviewing</option>
            <option value="Filled">Filled</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        <div className="btn-group-actions">
          <button
            type="button"
            className="action-btn action-edit"
            onClick={() => onEdit(job)}
            title="Edit Job Opening"
            aria-label="Edit Job"
          >
            <Edit2 size={15} />
            <span>Edit</span>
          </button>
          <button
            type="button"
            className="action-btn action-delete"
            onClick={() => onDelete(id)}
            title="Delete Job"
            aria-label="Delete Job"
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
