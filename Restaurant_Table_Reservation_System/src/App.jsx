import React, { useState, useEffect, useCallback } from 'react';
import {
  UtensilsCrossed,
  Plus,
  Crown,
  Wine,
  Sparkles,
  CalendarCheck2
} from 'lucide-react';
import api from './services/api';
import ReservationList from './components/ReservationList';
import ReservationForm from './components/ReservationForm';
import Message from './components/Message';
import './App.css';

export function App() {
  // Master state
  const [reservations, setReservations] = useState([]);
  const [tableAreas, setTableAreas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReservation, setEditingReservation] = useState(null);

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
      const [areasRes, resRes] = await Promise.all([
        api.getTableAreas(),
        api.getReservations()
      ]);
      setTableAreas(areasRes.data || []);
      setReservations(resRes.data || []);
    } catch (err) {
      console.error('Failed to load initial data:', err);
      showToast('error', 'Failed to load table reservations. Please refresh.');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open modal for new table booking
  const handleOpenNewBooking = () => {
    setEditingReservation(null);
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleEditReservation = (reservation) => {
    setEditingReservation(reservation);
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingReservation(null);
  };

  // Form submit handler (Create / Update)
  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingReservation && editingReservation.id) {
        // Update existing
        const res = await api.updateReservation(editingReservation.id, formData);
        setReservations((prev) =>
          prev.map((r) => (r.id === editingReservation.id ? res.data : r))
        );
        showToast('success', `Reservation for ${res.data.customerName} updated successfully!`);
      } else {
        // Create new
        const res = await api.createReservation(formData);
        setReservations((prev) => [res.data, ...prev]);
        showToast('success', `Table reserved for ${res.data.customerName} (${res.data.id})!`);
      }
      handleCloseModal();
    } catch (err) {
      console.error('Form submission failed:', err);
      showToast('error', err.message || 'An error occurred while saving.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete reservation handler with confirmation
  const handleDeleteReservation = async (id) => {
    const target = reservations.find((r) => r.id === id);
    const customerName = target ? target.customerName : 'this guest';

    if (window.confirm(`Are you sure you want to cancel and remove the reservation for ${customerName}?`)) {
      try {
        await api.deleteReservation(id);
        setReservations((prev) => prev.filter((r) => r.id !== id));
        showToast('warning', `Reservation ${id} for ${customerName} was cancelled.`);
      } catch (err) {
        console.error('Delete failed:', err);
        showToast('error', 'Failed to cancel reservation.');
      }
    }
  };

  // Quick status change from card dropdown
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await api.updateReservation(id, { status: newStatus });
      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
      );
      showToast('info', `Status for ${res.data.customerName} updated to "${newStatus}".`);
    } catch (err) {
      console.error('Status update failed:', err);
      showToast('error', 'Failed to update status.');
    }
  };

  // Reset to demo data
  const handleResetDemoData = async () => {
    if (window.confirm('Reset all table reservations back to default demo data?')) {
      try {
        setIsLoading(true);
        const res = await api.resetToDefault();
        setReservations(res.data);
        showToast('info', 'Database reset to initial demo reservations.');
      } catch (err) {
        showToast('error', 'Failed to reset demo data.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="app-container">
      {/* Top Navigation Bar */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-section">
            <div className="brand-logo-icon">
              <UtensilsCrossed size={22} />
            </div>
            <div>
              <h1 className="brand-title">
                Aura <span>Bistro</span>
              </h1>
              <p className="brand-tagline">Table Reservation & Dining Concierge</p>
            </div>
          </div>

          <div className="header-right-actions">
            <div className="system-status-indicator">
              <span className="pulse-dot"></span>
              <span>Table Management Live</span>
            </div>

            <button
              type="button"
              onClick={handleOpenNewBooking}
              className="btn btn-primary"
              id="header-reserve-table-btn"
            >
              <Plus size={18} />
              <span>Reserve Table</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="app-main">
        <ReservationList
          reservations={reservations}
          tableAreas={tableAreas}
          isLoading={isLoading}
          onEdit={handleEditReservation}
          onDelete={handleDeleteReservation}
          onStatusChange={handleStatusChange}
          onOpenBookingModal={handleOpenNewBooking}
          onResetDemoData={handleResetDemoData}
        />
      </main>

      {/* Modal Dialog for Booking / Editing */}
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
            <ReservationForm
              initialData={editingReservation}
              tableAreas={tableAreas}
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
