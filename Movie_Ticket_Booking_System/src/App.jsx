import React, { useState, useEffect, useCallback } from 'react';
import {
  Film,
  Plus,
  Ticket,
  Sparkles,
  Clapperboard,
  Tv
} from 'lucide-react';
import api from './services/api';
import BookingList from './components/BookingList';
import BookingForm from './components/BookingForm';
import Message from './components/Message';
import './App.css';

export function App() {
  // Master state
  const [bookings, setBookings] = useState([]);
  const [movies, setMovies] = useState([]);
  const [screens, setScreens] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);

  // Toast State
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, text, duration = 4000) => {
    setToast({ type, text });
    if (duration > 0) {
      setTimeout(() => {
        setToast((current) => (current && current.text === text ? null : current));
      }, duration);
    }
  }, []);

  // Fetch initial data
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [moviesRes, screensRes, bookingsRes] = await Promise.all([
        api.getMovies(),
        api.getScreens(),
        api.getBookings()
      ]);
      setMovies(moviesRes.data || []);
      setScreens(screensRes.data || []);
      setBookings(bookingsRes.data || []);
    } catch (err) {
      console.error('Failed to load initial cinema data:', err);
      showToast('error', 'Failed to load movie bookings. Please refresh.');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open modal for booking new movie tickets
  const handleOpenNewBooking = () => {
    setEditingBooking(null);
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleEditBooking = (booking) => {
    setEditingBooking(booking);
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingBooking(null);
  };

  // Form submit handler (Create / Update)
  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingBooking && editingBooking.id) {
        // Update existing
        const res = await api.updateBooking(editingBooking.id, formData);
        setBookings((prev) =>
          prev.map((b) => (b.id === editingBooking.id ? res.data : b))
        );
        showToast('success', `Booking for ${res.data.customerName} (${res.data.movieTitle}) updated!`);
      } else {
        // Create new
        const res = await api.createBooking(formData);
        setBookings((prev) => [res.data, ...prev]);
        showToast('success', `Tickets booked for ${res.data.customerName} (${res.data.id})!`);
      }
      handleCloseModal();
    } catch (err) {
      console.error('Form submission failed:', err);
      showToast('error', err.message || 'An error occurred while reserving tickets.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete ticket handler with confirmation
  const handleDeleteBooking = async (id) => {
    const target = bookings.find((b) => b.id === id);
    const label = target ? `${target.customerName} - ${target.movieTitle}` : 'this booking';

    if (window.confirm(`Are you sure you want to cancel and refund tickets for ${label}?`)) {
      try {
        await api.deleteBooking(id);
        setBookings((prev) => prev.filter((b) => b.id !== id));
        showToast('warning', `Ticket ${id} was cancelled & removed.`);
      } catch (err) {
        console.error('Delete failed:', err);
        showToast('error', 'Failed to cancel ticket.');
      }
    }
  };

  // Quick status change from card dropdown
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await api.updateBooking(id, { status: newStatus });
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
      );
      showToast('info', `Status for ticket ${id} updated to "${newStatus}".`);
    } catch (err) {
      console.error('Status update failed:', err);
      showToast('error', 'Failed to update status.');
    }
  };

  // Reset to demo data
  const handleResetDemoData = async () => {
    if (window.confirm('Reset all movie bookings back to default demo records?')) {
      try {
        setIsLoading(true);
        const res = await api.resetToDefault();
        setBookings(res.data);
        showToast('info', 'Database reset to initial demo movie tickets.');
      } catch (err) {
        showToast('error', 'Failed to reset demo data.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="app-container">
      {/* Top Header Navigation */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-section">
            <div className="brand-logo-icon">
              <Film size={24} />
            </div>
            <div>
              <h1 className="brand-title">
                Cine<span>Pass</span>
              </h1>
              <p className="brand-tagline">Cinema Box Office & E-Ticket Management</p>
            </div>
          </div>

          <div className="header-right-actions">
            <div className="system-status-indicator">
              <span className="pulse-dot"></span>
              <span>Box Office Live</span>
            </div>

            <button
              type="button"
              onClick={handleOpenNewBooking}
              className="btn btn-primary"
              id="header-book-tickets-btn"
            >
              <Plus size={18} />
              <span>Book Tickets</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="app-main">
        <BookingList
          bookings={bookings}
          movies={movies}
          screens={screens}
          isLoading={isLoading}
          onEdit={handleEditBooking}
          onDelete={handleDeleteBooking}
          onStatusChange={handleStatusChange}
          onOpenBookingModal={handleOpenNewBooking}
          onResetDemoData={handleResetDemoData}
        />
      </main>

      {/* Modal Dialog for Ticket Booking / Editing */}
      {isModalOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
        >
          <div className="modal-dialog-container">
            <BookingForm
              initialData={editingBooking}
              movies={movies}
              onSubmit={handleFormSubmit}
              onCancel={handleCloseModal}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="toast-fixed-container">
          <Message
            type={toast.type}
            text={toast.text}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}

export default App;
