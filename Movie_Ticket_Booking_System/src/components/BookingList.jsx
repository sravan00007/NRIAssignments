import React, { useState, useMemo } from 'react';
import {
  Search,
  Film,
  Ticket,
  DollarSign,
  Crown,
  CheckCircle2,
  Clock,
  Clock3,
  XCircle,
  RefreshCw,
  PlusCircle,
  Sparkles,
  MapPin,
  TrendingUp
} from 'lucide-react';
import BookingCard from './BookingCard';
import Loader from './Loader';

export const BookingList = ({
  bookings = [],
  movies = [],
  screens = [],
  isLoading = false,
  onEdit,
  onDelete,
  onStatusChange,
  onOpenBookingModal,
  onResetDemoData
}) => {
  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMovie, setSelectedMovie] = useState('ALL');
  const [selectedScreen, setSelectedScreen] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedDateFilter, setSelectedDateFilter] = useState('ALL'); // ALL, TODAY, UPCOMING, PAST
  const [onlyVIP, setOnlyVIP] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  // Compute live KPI metrics
  const stats = useMemo(() => {
    const total = bookings.length;
    const confirmed = bookings.filter((b) => b.status === 'Confirmed').length;
    const checkedIn = bookings.filter((b) => b.status === 'Checked-In').length;
    const completed = bookings.filter((b) => b.status === 'Completed').length;
    const cancelled = bookings.filter((b) => b.status === 'Cancelled').length;
    const totalTickets = bookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + (Number(b.ticketCount) || 0), 0);
    const totalRevenue = bookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + (Number(b.totalAmount) || (Number(b.ticketCount) * Number(b.ticketPrice)) || 0), 0);

    return { total, confirmed, checkedIn, completed, cancelled, totalTickets, totalRevenue };
  }, [bookings]);

  // Multi-criteria filter & search logic
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      // 1. Search Query
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const matchesCustomer = (b.customerName || '').toLowerCase().includes(q);
        const matchesPhone = (b.customerPhone || '').includes(q);
        const matchesEmail = (b.customerEmail || '').toLowerCase().includes(q);
        const matchesId = (b.id || '').toLowerCase().includes(q);
        const matchesMovie = (b.movieTitle || '').toLowerCase().includes(q);
        const matchesScreen = (b.theaterScreen || '').toLowerCase().includes(q);
        const matchesSeats = Array.isArray(b.seatNumbers)
          ? b.seatNumbers.join(' ').toLowerCase().includes(q)
          : (b.seatNumbers || '').toLowerCase().includes(q);

        if (!matchesCustomer && !matchesPhone && !matchesEmail && !matchesId && !matchesMovie && !matchesScreen && !matchesSeats) {
          return false;
        }
      }

      // 2. Movie Filter
      if (selectedMovie !== 'ALL' && b.movieTitle !== selectedMovie) {
        return false;
      }

      // 3. Screen Filter
      if (selectedScreen !== 'ALL' && b.theaterScreen !== selectedScreen) {
        return false;
      }

      // 4. Status Filter
      if (selectedStatus !== 'ALL' && b.status !== selectedStatus) {
        return false;
      }

      // 5. Date Filter
      if (selectedDateFilter === 'TODAY' && b.showDate !== todayStr) {
        return false;
      }
      if (selectedDateFilter === 'UPCOMING' && b.showDate < todayStr) {
        return false;
      }
      if (selectedDateFilter === 'PAST' && b.showDate >= todayStr) {
        return false;
      }

      // 6. VIP Filter
      if (onlyVIP && !b.isVIP) {
        return false;
      }

      return true;
    });
  }, [bookings, searchTerm, selectedMovie, selectedScreen, selectedStatus, selectedDateFilter, onlyVIP, todayStr]);

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedMovie('ALL');
    setSelectedScreen('ALL');
    setSelectedStatus('ALL');
    setSelectedDateFilter('ALL');
    setOnlyVIP(false);
  };

  const isFiltered =
    searchTerm !== '' ||
    selectedMovie !== 'ALL' ||
    selectedScreen !== 'ALL' ||
    selectedStatus !== 'ALL' ||
    selectedDateFilter !== 'ALL' ||
    onlyVIP;

  return (
    <div className="booking-list-section">
      {/* KPI Box Office Stats Cards */}
      <div className="stats-kpi-grid">
        <div className="stat-card stat-total" onClick={() => setSelectedStatus('ALL')}>
          <div className="stat-icon-wrapper bg-crimson-subtle text-crimson">
            <Film size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Bookings</span>
            <span className="stat-number">{stats.total}</span>
          </div>
        </div>

        <div className="stat-card stat-revenue">
          <div className="stat-icon-wrapper bg-emerald-subtle text-emerald">
            <DollarSign size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Box Office Revenue</span>
            <span className="stat-number">${stats.totalRevenue.toFixed(2)}</span>
          </div>
        </div>

        <div className="stat-card stat-tickets">
          <div className="stat-icon-wrapper bg-indigo-subtle text-indigo">
            <Ticket size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Tickets Sold</span>
            <span className="stat-number">{stats.totalTickets} Seats</span>
          </div>
        </div>

        <div
          className={`stat-card stat-checkedin ${selectedStatus === 'Checked-In' ? 'stat-active' : ''}`}
          onClick={() => setSelectedStatus(selectedStatus === 'Checked-In' ? 'ALL' : 'Checked-In')}
        >
          <div className="stat-icon-wrapper bg-sky-subtle text-sky">
            <CheckCircle2 size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Checked-In</span>
            <span className="stat-number">{stats.checkedIn}</span>
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Movie Dropdown & Screen Filter */}
      <div className="directory-control-bar">
        {/* Search */}
        <div className="search-box-wrapper">
          <Search size={18} className="search-input-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by customer, movie, seat number, or ticket ID..."
            className="search-input-field"
            id="search-bookings-input"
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
          {/* Movie Filter */}
          <div className="select-wrapper">
            <select
              value={selectedMovie}
              onChange={(e) => setSelectedMovie(e.target.value)}
              className="control-select"
              aria-label="Filter by movie"
            >
              <option value="ALL">All Movies</option>
              {movies.map((m) => (
                <option key={m.id} value={m.title}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>

          {/* Screen Filter */}
          <div className="select-wrapper">
            <select
              value={selectedScreen}
              onChange={(e) => setSelectedScreen(e.target.value)}
              className="control-select"
              aria-label="Filter by auditorium screen"
            >
              <option value="ALL">All Screens</option>
              {screens.map((s) => (
                <option key={s} value={s}>
                  {s}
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
              aria-label="Filter by show date"
            >
              <option value="ALL">All Dates</option>
              <option value="TODAY">Today's Shows</option>
              <option value="UPCOMING">Upcoming Dates</option>
              <option value="PAST">Past Shows</option>
            </select>
          </div>

          {/* VIP Toggle */}
          <button
            type="button"
            onClick={() => setOnlyVIP(!onlyVIP)}
            className={`btn-vip-filter ${onlyVIP ? 'active-vip' : ''}`}
            title="Filter VIP Recliner tickets only"
          >
            <Crown size={15} />
            <span>VIP Only</span>
          </button>

          {/* Book Tickets Button */}
          <button
            type="button"
            onClick={onOpenBookingModal}
            className="btn btn-primary"
            id="btn-book-tickets-cta"
          >
            <PlusCircle size={18} />
            <span>Book Tickets</span>
          </button>
        </div>
      </div>

      {/* Status Chips Filter */}
      <div className="status-chips-container">
        <span className="filter-label">Ticket Status:</span>
        <div className="chips-list">
          {['ALL', 'Confirmed', 'Checked-In', 'Completed', 'Cancelled'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setSelectedStatus(status)}
              className={`chip-btn ${selectedStatus === status ? 'chip-active' : ''}`}
            >
              {status === 'ALL' ? 'All Tickets' : status}
              <span className="chip-count">
                {status === 'ALL'
                  ? stats.total
                  : status === 'Confirmed'
                  ? stats.confirmed
                  : status === 'Checked-In'
                  ? stats.checkedIn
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
          E-Ticket Registrations
          <span className="records-badge">{filteredBookings.length} Bookings</span>
        </h2>
        {onResetDemoData && (
          <button
            type="button"
            onClick={onResetDemoData}
            className="btn-demo-reset"
            title="Reset database to demo tickets"
          >
            <RefreshCw size={14} /> Reset Demo Data
          </button>
        )}
      </div>

      {/* Ticket Cards Grid or Skeleton Loader */}
      {isLoading ? (
        <Loader type="skeleton" />
      ) : filteredBookings.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon-circle">
            <Ticket size={36} className="text-muted" />
          </div>
          <h3 className="empty-title">No Movie Tickets Found</h3>
          <p className="empty-description">
            {isFiltered
              ? 'No movie bookings match your current search and filter parameters.'
              : 'There are currently no cinema ticket bookings in the system.'}
          </p>
          <div className="empty-actions-row">
            {isFiltered && (
              <button type="button" onClick={clearAllFilters} className="btn btn-secondary">
                Reset Filters
              </button>
            )}
            <button type="button" onClick={onOpenBookingModal} className="btn btn-primary">
              <PlusCircle size={17} />
              <span>Book First Movie</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bookings-grid" id="bookings-cards-container">
          {filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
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

export default BookingList;
