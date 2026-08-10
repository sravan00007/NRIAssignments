import React, { useState, useMemo } from 'react';
import {
  Search,
  Users,
  Calendar,
  UtensilsCrossed,
  Crown,
  CheckCircle2,
  Clock,
  Clock3,
  XCircle,
  RefreshCw,
  PlusCircle,
  Sparkles,
  MapPin
} from 'lucide-react';
import ReservationCard from './ReservationCard';
import Loader from './Loader';

export const ReservationList = ({
  reservations = [],
  tableAreas = [],
  isLoading = false,
  onEdit,
  onDelete,
  onStatusChange,
  onOpenBookingModal,
  onResetDemoData
}) => {
  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedArea, setSelectedArea] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedDateFilter, setSelectedDateFilter] = useState('ALL'); // ALL, TODAY, UPCOMING, PAST
  const [onlyVIP, setOnlyVIP] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  // Compute live KPI metrics
  const stats = useMemo(() => {
    const total = reservations.length;
    const confirmed = reservations.filter((r) => r.status === 'Confirmed').length;
    const seated = reservations.filter((r) => r.status === 'Seated').length;
    const completed = reservations.filter((r) => r.status === 'Completed').length;
    const cancelled = reservations.filter((r) => r.status === 'Cancelled').length;
    const vips = reservations.filter((r) => r.isVIP && r.status !== 'Cancelled').length;
    const totalGuests = reservations
      .filter((r) => r.status !== 'Cancelled')
      .reduce((sum, r) => sum + (Number(r.guestCount) || 0), 0);

    return { total, confirmed, seated, completed, cancelled, vips, totalGuests };
  }, [reservations]);

  // Multi-criteria filter & search
  const filteredReservations = useMemo(() => {
    return reservations.filter((r) => {
      // 1. Search Query
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const matchesName = (r.customerName || '').toLowerCase().includes(q);
        const matchesPhone = (r.customerPhone || '').includes(q);
        const matchesEmail = (r.customerEmail || '').toLowerCase().includes(q);
        const matchesId = (r.id || '').toLowerCase().includes(q);
        const matchesArea = (r.tableArea || '').toLowerCase().includes(q);
        const matchesOccasion = (r.occasion || '').toLowerCase().includes(q);

        if (!matchesName && !matchesPhone && !matchesEmail && !matchesId && !matchesArea && !matchesOccasion) {
          return false;
        }
      }

      // 2. Table Area
      if (selectedArea !== 'ALL' && r.tableArea !== selectedArea) {
        return false;
      }

      // 3. Status
      if (selectedStatus !== 'ALL' && r.status !== selectedStatus) {
        return false;
      }

      // 4. Date Filter
      if (selectedDateFilter === 'TODAY' && r.reservationDate !== todayStr) {
        return false;
      }
      if (selectedDateFilter === 'UPCOMING' && r.reservationDate < todayStr) {
        return false;
      }
      if (selectedDateFilter === 'PAST' && r.reservationDate >= todayStr) {
        return false;
      }

      // 5. VIP Filter
      if (onlyVIP && !r.isVIP) {
        return false;
      }

      return true;
    });
  }, [reservations, searchTerm, selectedArea, selectedStatus, selectedDateFilter, onlyVIP, todayStr]);

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedArea('ALL');
    setSelectedStatus('ALL');
    setSelectedDateFilter('ALL');
    setOnlyVIP(false);
  };

  const isFiltered =
    searchTerm !== '' ||
    selectedArea !== 'ALL' ||
    selectedStatus !== 'ALL' ||
    selectedDateFilter !== 'ALL' ||
    onlyVIP;

  return (
    <div className="reservation-list-section">
      {/* KPI Overview Cards */}
      <div className="stats-kpi-grid">
        <div className="stat-card stat-total" onClick={() => setSelectedStatus('ALL')}>
          <div className="stat-icon-wrapper bg-gold-subtle text-gold">
            <UtensilsCrossed size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Bookings</span>
            <span className="stat-number">{stats.total}</span>
          </div>
        </div>

        <div
          className={`stat-card stat-confirmed ${selectedStatus === 'Confirmed' ? 'stat-active' : ''}`}
          onClick={() => setSelectedStatus(selectedStatus === 'Confirmed' ? 'ALL' : 'Confirmed')}
        >
          <div className="stat-icon-wrapper bg-emerald-subtle text-emerald">
            <CheckCircle2 size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Confirmed</span>
            <span className="stat-number">{stats.confirmed}</span>
          </div>
        </div>

        <div
          className={`stat-card stat-seated ${selectedStatus === 'Seated' ? 'stat-active' : ''}`}
          onClick={() => setSelectedStatus(selectedStatus === 'Seated' ? 'ALL' : 'Seated')}
        >
          <div className="stat-icon-wrapper bg-amber-subtle text-amber">
            <Clock size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Currently Seated</span>
            <span className="stat-number">{stats.seated}</span>
          </div>
        </div>

        <div className="stat-card stat-guests">
          <div className="stat-icon-wrapper bg-indigo-subtle text-indigo">
            <Users size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Expected Covers</span>
            <span className="stat-number">{stats.totalGuests} Guests</span>
          </div>
        </div>
      </div>

      {/* Control Bar: Search & Selectors */}
      <div className="directory-control-bar">
        {/* Search */}
        <div className="search-box-wrapper">
          <Search size={18} className="search-input-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by guest name, phone, table area, or booking ID..."
            className="search-input-field"
            id="search-reservations-input"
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

        {/* Dropdowns */}
        <div className="filter-dropdowns-group">
          {/* Seating Area */}
          <div className="select-wrapper">
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="control-select"
              aria-label="Filter by dining area"
            >
              <option value="ALL">All Dining Areas</option>
              {tableAreas.map((area) => (
                <option key={area.id} value={area.name}>
                  {area.name}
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
              aria-label="Filter by date"
            >
              <option value="ALL">All Dates</option>
              <option value="TODAY">Today's Service</option>
              <option value="UPCOMING">Upcoming Bookings</option>
              <option value="PAST">Past Service</option>
            </select>
          </div>

          {/* VIP Toggle Button */}
          <button
            type="button"
            onClick={() => setOnlyVIP(!onlyVIP)}
            className={`btn-vip-filter ${onlyVIP ? 'active-vip' : ''}`}
            title="Filter VIP guest reservations only"
          >
            <Crown size={15} />
            <span>VIP Only</span>
          </button>

          {/* Book Table Button */}
          <button
            type="button"
            onClick={onOpenBookingModal}
            className="btn btn-primary"
            id="btn-reserve-table-cta"
          >
            <PlusCircle size={18} />
            <span>Reserve Table</span>
          </button>
        </div>
      </div>

      {/* Status Chips Filter */}
      <div className="status-chips-container">
        <span className="filter-label">Table Status:</span>
        <div className="chips-list">
          {['ALL', 'Confirmed', 'Seated', 'Completed', 'Cancelled'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setSelectedStatus(status)}
              className={`chip-btn ${selectedStatus === status ? 'chip-active' : ''}`}
            >
              {status === 'ALL' ? 'All Tables' : status}
              <span className="chip-count">
                {status === 'ALL'
                  ? stats.total
                  : status === 'Confirmed'
                  ? stats.confirmed
                  : status === 'Seated'
                  ? stats.seated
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

      {/* Directory Header Row */}
      <div className="directory-header-row">
        <h2 className="directory-heading">
          Table Reservations
          <span className="records-badge">{filteredReservations.length} Bookings</span>
        </h2>
        {onResetDemoData && (
          <button
            type="button"
            onClick={onResetDemoData}
            className="btn-demo-reset"
            title="Reset database to initial demo reservations"
          >
            <RefreshCw size={14} /> Reset Demo Data
          </button>
        )}
      </div>

      {/* Main Reservation Cards Grid or Skeletons */}
      {isLoading ? (
        <Loader type="skeleton" />
      ) : filteredReservations.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon-circle">
            <UtensilsCrossed size={36} className="text-muted" />
          </div>
          <h3 className="empty-title">No Reservations Found</h3>
          <p className="empty-description">
            {isFiltered
              ? 'No table bookings match your selected search or filter criteria.'
              : 'There are currently no table reservations on file.'}
          </p>
          <div className="empty-actions-row">
            {isFiltered && (
              <button type="button" onClick={clearAllFilters} className="btn btn-secondary">
                Reset Filters
              </button>
            )}
            <button type="button" onClick={onOpenBookingModal} className="btn btn-primary">
              <PlusCircle size={17} />
              <span>Book First Table</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="reservations-grid" id="reservations-cards-container">
          {filteredReservations.map((reservation) => (
            <ReservationCard
              key={reservation.id}
              reservation={reservation}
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

export default ReservationList;
