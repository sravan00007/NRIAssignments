import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Calendar,
  Activity,
  UserCheck,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  PlusCircle,
  SlidersHorizontal,
  Stethoscope
} from 'lucide-react';
import AppointmentCard from './AppointmentCard';
import Loader from './Loader';

export const AppointmentList = ({
  appointments = [],
  departments = [],
  isLoading = false,
  onEdit,
  onDelete,
  onStatusChange,
  onOpenBookingModal,
  onResetDemoData
}) => {
  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedDateFilter, setSelectedDateFilter] = useState('ALL'); // ALL, TODAY, UPCOMING, PAST

  const todayStr = new Date().toISOString().split('T')[0];

  // Compute live KPI counters
  const stats = useMemo(() => {
    const total = appointments.length;
    const scheduled = appointments.filter((a) => a.status === 'Scheduled').length;
    const inProgress = appointments.filter((a) => a.status === 'In-Progress').length;
    const completed = appointments.filter((a) => a.status === 'Completed').length;
    const cancelled = appointments.filter((a) => a.status === 'Cancelled').length;
    const emergencies = appointments.filter((a) => a.isEmergency && a.status !== 'Cancelled').length;

    return { total, scheduled, inProgress, completed, cancelled, emergencies };
  }, [appointments]);

  // Filter and search logic
  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      // 1. Search Query
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchesName = (apt.patientName || '').toLowerCase().includes(query);
        const matchesDoc = (apt.doctorName || '').toLowerCase().includes(query);
        const matchesDept = (apt.departmentName || '').toLowerCase().includes(query);
        const matchesId = (apt.id || '').toLowerCase().includes(query);
        const matchesPhone = (apt.patientPhone || '').includes(query);

        if (!matchesName && !matchesDoc && !matchesDept && !matchesId && !matchesPhone) {
          return false;
        }
      }

      // 2. Department Filter
      if (selectedDept !== 'ALL' && apt.departmentId !== selectedDept) {
        return false;
      }

      // 3. Status Filter
      if (selectedStatus !== 'ALL' && apt.status !== selectedStatus) {
        return false;
      }

      // 4. Date Filter
      if (selectedDateFilter === 'TODAY' && apt.appointmentDate !== todayStr) {
        return false;
      }
      if (selectedDateFilter === 'UPCOMING' && apt.appointmentDate < todayStr) {
        return false;
      }
      if (selectedDateFilter === 'PAST' && apt.appointmentDate >= todayStr) {
        return false;
      }

      return true;
    });
  }, [appointments, searchTerm, selectedDept, selectedStatus, selectedDateFilter, todayStr]);

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedDept('ALL');
    setSelectedStatus('ALL');
    setSelectedDateFilter('ALL');
  };

  const isFiltered =
    searchTerm !== '' || selectedDept !== 'ALL' || selectedStatus !== 'ALL' || selectedDateFilter !== 'ALL';

  return (
    <div className="appointment-list-section">
      {/* KPI Stats Overview Cards */}
      <div className="stats-kpi-grid">
        <div className="stat-card stat-total" onClick={() => setSelectedStatus('ALL')}>
          <div className="stat-icon-wrapper bg-cyan-subtle text-cyan">
            <Activity size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Appointments</span>
            <span className="stat-number">{stats.total}</span>
          </div>
        </div>

        <div
          className={`stat-card stat-scheduled ${selectedStatus === 'Scheduled' ? 'stat-active' : ''}`}
          onClick={() => setSelectedStatus(selectedStatus === 'Scheduled' ? 'ALL' : 'Scheduled')}
        >
          <div className="stat-icon-wrapper bg-sky-subtle text-sky">
            <Clock size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Scheduled</span>
            <span className="stat-number">{stats.scheduled}</span>
          </div>
        </div>

        <div
          className={`stat-card stat-progress ${selectedStatus === 'In-Progress' ? 'stat-active' : ''}`}
          onClick={() => setSelectedStatus(selectedStatus === 'In-Progress' ? 'ALL' : 'In-Progress')}
        >
          <div className="stat-icon-wrapper bg-amber-subtle text-amber">
            <UserCheck size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">In-Progress</span>
            <span className="stat-number">{stats.inProgress}</span>
          </div>
        </div>

        <div
          className={`stat-card stat-completed ${selectedStatus === 'Completed' ? 'stat-active' : ''}`}
          onClick={() => setSelectedStatus(selectedStatus === 'Completed' ? 'ALL' : 'Completed')}
        >
          <div className="stat-icon-wrapper bg-emerald-subtle text-emerald">
            <CheckCircle size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Completed</span>
            <span className="stat-number">{stats.completed}</span>
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Filters & Action Buttons */}
      <div className="directory-control-bar">
        {/* Search Field */}
        <div className="search-box-wrapper">
          <Search size={18} className="search-input-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by patient name, phone, doctor, or ID..."
            className="search-input-field"
            id="search-appointments-input"
          />
          {searchTerm && (
            <button type="button" onClick={() => setSearchTerm('')} className="search-clear-btn" aria-label="Clear search">
              <XCircle size={16} />
            </button>
          )}
        </div>

        {/* Filter Dropdowns */}
        <div className="filter-dropdowns-group">
          {/* Department */}
          <div className="select-wrapper">
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="control-select"
              aria-label="Filter by department"
            >
              <option value="ALL">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div className="select-wrapper">
            <select
              value={selectedDateFilter}
              onChange={(e) => setSelectedDateFilter(e.target.value)}
              className="control-select"
              aria-label="Filter by date range"
            >
              <option value="ALL">All Dates</option>
              <option value="TODAY">Today's Visits</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="PAST">Past Visits</option>
            </select>
          </div>

          {/* Quick Action: New Booking */}
          <button
            type="button"
            onClick={onOpenBookingModal}
            className="btn btn-primary btn-book-hero"
            id="btn-open-booking-modal"
          >
            <PlusCircle size={18} />
            <span>Book Patient</span>
          </button>
        </div>
      </div>

      {/* Status Filter Chips Row */}
      <div className="status-chips-container">
        <span className="filter-label">Status Filter:</span>
        <div className="chips-list">
          {['ALL', 'Scheduled', 'In-Progress', 'Completed', 'Cancelled'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setSelectedStatus(status)}
              className={`chip-btn ${selectedStatus === status ? 'chip-active' : ''}`}
            >
              {status === 'ALL' ? 'All Statuses' : status}
              <span className="chip-count">
                {status === 'ALL'
                  ? stats.total
                  : status === 'Scheduled'
                  ? stats.scheduled
                  : status === 'In-Progress'
                  ? stats.inProgress
                  : status === 'Completed'
                  ? stats.completed
                  : stats.cancelled}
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

      {/* Results Count & Directory Header */}
      <div className="directory-header-row">
        <h2 className="directory-heading">
          Appointment Records
          <span className="records-badge">{filteredAppointments.length} found</span>
        </h2>
        {onResetDemoData && (
          <button
            type="button"
            onClick={onResetDemoData}
            className="btn-demo-reset"
            title="Reset database to initial sample records"
          >
            <RefreshCw size={14} /> Reset Demo Data
          </button>
        )}
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <Loader type="skeleton" />
      ) : filteredAppointments.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon-circle">
            <Stethoscope size={36} className="text-muted" />
          </div>
          <h3 className="empty-title">No Appointments Found</h3>
          <p className="empty-description">
            {isFiltered
              ? 'No appointment records match your active search and filter criteria.'
              : 'There are currently no hospital appointments in the system.'}
          </p>
          <div className="empty-actions-row">
            {isFiltered ? (
              <button type="button" onClick={clearAllFilters} className="btn btn-secondary">
                Reset Filter Criteria
              </button>
            ) : null}
            <button type="button" onClick={onOpenBookingModal} className="btn btn-primary">
              <PlusCircle size={17} />
              <span>Book an Appointment</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="appointments-grid" id="appointments-cards-container">
          {filteredAppointments.map((apt) => (
            <AppointmentCard
              key={apt.id}
              appointment={apt}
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

export default AppointmentList;
