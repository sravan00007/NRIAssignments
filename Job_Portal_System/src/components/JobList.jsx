import React, { useState, useMemo } from 'react';
import {
  Search,
  Briefcase,
  Users,
  Globe,
  DollarSign,
  Sparkles,
  CheckCircle2,
  Clock3,
  CheckCheck,
  Archive,
  RefreshCw,
  PlusCircle,
  XCircle,
  Building2,
  Filter
} from 'lucide-react';
import JobCard from './JobCard';
import Loader from './Loader';

export const JobList = ({
  jobs = [],
  departments = [],
  workplaceTypes = [],
  experienceLevels = [],
  isLoading = false,
  onEdit,
  onDelete,
  onStatusChange,
  onOpenJobModal,
  onResetDemoData
}) => {
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedWorkplace, setSelectedWorkplace] = useState('ALL');
  const [selectedExp, setSelectedExp] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [onlyFeatured, setOnlyFeatured] = useState(false);

  // Compute live KPIs
  const stats = useMemo(() => {
    const total = jobs.length;
    const active = jobs.filter((j) => j.status === 'Active').length;
    const interviewing = jobs.filter((j) => j.status === 'Interviewing').length;
    const filled = jobs.filter((j) => j.status === 'Filled').length;
    const archived = jobs.filter((j) => j.status === 'Archived').length;
    const remoteRoles = jobs.filter((j) => j.workplaceType === 'Remote').length;
    const totalApplicants = jobs.reduce((sum, j) => sum + (Number(j.applicantsCount) || 0), 0);

    return { total, active, interviewing, filled, archived, remoteRoles, totalApplicants };
  }, [jobs]);

  // Multi-criteria filter & search logic
  const filteredJobs = useMemo(() => {
    return jobs.filter((j) => {
      // 1. Search Query
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const matchesTitle = (j.title || '').toLowerCase().includes(q);
        const matchesCompany = (j.company || '').toLowerCase().includes(q);
        const matchesLocation = (j.location || '').toLowerCase().includes(q);
        const matchesId = (j.id || '').toLowerCase().includes(q);
        const matchesDesc = (j.description || '').toLowerCase().includes(q);
        const matchesSkills = Array.isArray(j.skillsRequired)
          ? j.skillsRequired.join(' ').toLowerCase().includes(q)
          : (j.skillsRequired || '').toLowerCase().includes(q);

        if (!matchesTitle && !matchesCompany && !matchesLocation && !matchesId && !matchesDesc && !matchesSkills) {
          return false;
        }
      }

      // 2. Department
      if (selectedDept !== 'ALL' && j.department !== selectedDept) {
        return false;
      }

      // 3. Workplace Mode
      if (selectedWorkplace !== 'ALL' && j.workplaceType !== selectedWorkplace) {
        return false;
      }

      // 4. Experience Level
      if (selectedExp !== 'ALL' && j.experienceLevel !== selectedExp) {
        return false;
      }

      // 5. Status
      if (selectedStatus !== 'ALL' && j.status !== selectedStatus) {
        return false;
      }

      // 6. Featured
      if (onlyFeatured && !j.isFeatured) {
        return false;
      }

      return true;
    });
  }, [jobs, searchTerm, selectedDept, selectedWorkplace, selectedExp, selectedStatus, onlyFeatured]);

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedDept('ALL');
    setSelectedWorkplace('ALL');
    setSelectedExp('ALL');
    setSelectedStatus('ALL');
    setOnlyFeatured(false);
  };

  const isFiltered =
    searchTerm !== '' ||
    selectedDept !== 'ALL' ||
    selectedWorkplace !== 'ALL' ||
    selectedExp !== 'ALL' ||
    selectedStatus !== 'ALL' ||
    onlyFeatured;

  return (
    <div className="job-list-section">
      {/* Live Hiring KPI Dashboard */}
      <div className="stats-kpi-grid">
        <div className="stat-card stat-total" onClick={() => setSelectedStatus('ALL')}>
          <div className="stat-icon-wrapper bg-indigo-subtle text-primary-600">
            <Briefcase size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Openings</span>
            <span className="stat-number">{stats.total}</span>
          </div>
        </div>

        <div
          className={`stat-card stat-active ${selectedStatus === 'Active' ? 'stat-active-selected' : ''}`}
          onClick={() => setSelectedStatus(selectedStatus === 'Active' ? 'ALL' : 'Active')}
        >
          <div className="stat-icon-wrapper bg-emerald-subtle text-emerald">
            <CheckCircle2 size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Active Roles</span>
            <span className="stat-number">{stats.active}</span>
          </div>
        </div>

        <div className="stat-card stat-remote" onClick={() => setSelectedWorkplace('Remote')}>
          <div className="stat-icon-wrapper bg-cyan-subtle text-cyan">
            <Globe size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Remote Roles</span>
            <span className="stat-number">{stats.remoteRoles}</span>
          </div>
        </div>

        <div className="stat-card stat-applicants">
          <div className="stat-icon-wrapper bg-purple-subtle text-purple">
            <Users size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Applicants</span>
            <span className="stat-number">{stats.totalApplicants}</span>
          </div>
        </div>
      </div>

      {/* Control Bar: Search & Select Dropdowns */}
      <div className="directory-control-bar">
        {/* Search */}
        <div className="search-box-wrapper">
          <Search size={18} className="search-input-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by job title, company, skills (e.g. React, Python), location..."
            className="search-input-field"
            id="search-jobs-input"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="search-clear-btn"
              aria-label="Clear search"
            >
              <XCircle size={16} />
            </button>
          )}
        </div>

        {/* Filters Group */}
        <div className="filter-dropdowns-group">
          {/* Department Filter */}
          <div className="select-wrapper">
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="control-select"
              aria-label="Filter by department"
            >
              <option value="ALL">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Workplace Mode Filter */}
          <div className="select-wrapper">
            <select
              value={selectedWorkplace}
              onChange={(e) => setSelectedWorkplace(e.target.value)}
              className="control-select"
              aria-label="Filter by workplace type"
            >
              <option value="ALL">All Work Modes</option>
              {workplaceTypes.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </div>

          {/* Experience Filter */}
          <div className="select-wrapper">
            <select
              value={selectedExp}
              onChange={(e) => setSelectedExp(e.target.value)}
              className="control-select"
              aria-label="Filter by experience level"
            >
              <option value="ALL">All Levels</option>
              {experienceLevels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Featured Toggle */}
          <button
            type="button"
            onClick={() => setOnlyFeatured(!onlyFeatured)}
            className={`btn-featured-filter ${onlyFeatured ? 'active-featured' : ''}`}
            title="Show featured roles only"
          >
            <Sparkles size={15} />
            <span>Featured</span>
          </button>

          {/* Post Job CTA Button */}
          <button
            type="button"
            onClick={onOpenJobModal}
            className="btn btn-primary"
            id="btn-post-job-cta"
          >
            <PlusCircle size={18} />
            <span>Post a Job</span>
          </button>
        </div>
      </div>

      {/* Status Filter Chips */}
      <div className="status-chips-container">
        <span className="filter-label">Job Status:</span>
        <div className="chips-list">
          {['ALL', 'Active', 'Interviewing', 'Filled', 'Archived'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setSelectedStatus(status)}
              className={`chip-btn ${selectedStatus === status ? 'chip-active' : ''}`}
            >
              {status === 'ALL' ? 'All Roles' : status}
              <span className="chip-count">
                {status === 'ALL'
                  ? stats.total
                  : status === 'Active'
                  ? stats.active
                  : status === 'Interviewing'
                  ? stats.interviewing
                  : status === 'Filled'
                  ? stats.filled
                  : stats.archived}
              </span>
            </button>
          ))}
        </div>

        {isFiltered && (
          <button type="button" onClick={clearAllFilters} className="clear-filters-link">
            Clear all filters
          </button>
        )}
      </div>

      {/* Directory Header Row */}
      <div className="directory-header-row">
        <h2 className="directory-heading">
          Available Positions
          <span className="records-badge">{filteredJobs.length} Openings</span>
        </h2>
        {onResetDemoData && (
          <button
            type="button"
            onClick={onResetDemoData}
            className="btn-demo-reset"
            title="Reset database to demo jobs"
          >
            <RefreshCw size={14} /> Reset Demo Data
          </button>
        )}
      </div>

      {/* Job Postings Grid or Skeleton Loader */}
      {isLoading ? (
        <Loader type="skeleton" />
      ) : filteredJobs.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon-circle">
            <Briefcase size={36} className="text-muted" />
          </div>
          <h3 className="empty-title">No Job Openings Found</h3>
          <p className="empty-description">
            {isFiltered
              ? 'No positions match your search and filter criteria. Try adjusting your keywords or filters.'
              : 'There are currently no job postings in the portal.'}
          </p>
          <div className="empty-actions-row">
            {isFiltered && (
              <button type="button" onClick={clearAllFilters} className="btn btn-secondary">
                Reset Filters
              </button>
            )}
            <button type="button" onClick={onOpenJobModal} className="btn btn-primary">
              <PlusCircle size={17} />
              <span>Post First Job</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="jobs-grid" id="jobs-cards-container">
          {filteredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default JobList;
