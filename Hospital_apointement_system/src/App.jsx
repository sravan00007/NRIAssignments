import React, { useState, useEffect, useCallback } from 'react';
import {
  HeartPulse,
  Plus,
  Activity,
  ShieldCheck,
  Building2,
  CalendarDays
} from 'lucide-react';
import api from './services/api';
import AppointmentList from './components/AppointmentList';
import AppointmentForm from './components/AppointmentForm';
import Message from './components/Message';
import Loader from './components/Loader';
import './App.css';

export function App() {
  // Master state
  const [appointments, setAppointments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);

  // Toast / Banner feedback state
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
      const [deptRes, aptRes] = await Promise.all([
        api.getDepartments(),
        api.getAppointments()
      ]);
      setDepartments(deptRes.data || []);
      setAppointments(aptRes.data || []);
    } catch (err) {
      console.error('Failed to load initial data:', err);
      showToast('error', 'Failed to load appointments. Please refresh the page.');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open booking modal for a new patient
  const handleOpenNewBooking = () => {
    setEditingAppointment(null);
    setIsModalOpen(true);
  };

  // Open modal in edit mode
  const handleEditAppointment = (appointment) => {
    setEditingAppointment(appointment);
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingAppointment(null);
  };

  // Form submit handler (creates or updates)
  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingAppointment && editingAppointment.id) {
        // Update existing
        const res = await api.updateAppointment(editingAppointment.id, formData);
        setAppointments((prev) =>
          prev.map((apt) => (apt.id === editingAppointment.id ? res.data : apt))
        );
        showToast('success', `Appointment for ${res.data.patientName} updated successfully!`);
      } else {
        // Create new
        const res = await api.createAppointment(formData);
        setAppointments((prev) => [res.data, ...prev]);
        showToast('success', `Appointment booked for ${res.data.patientName} (ID: ${res.data.id})!`);
      }
      handleCloseModal();
    } catch (err) {
      console.error('Form submission failed:', err);
      showToast('error', err.message || 'An error occurred while saving.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete appointment handler with confirmation
  const handleDeleteAppointment = async (id) => {
    const target = appointments.find((a) => a.id === id);
    const patientName = target ? target.patientName : 'this patient';

    if (window.confirm(`Are you sure you want to cancel and remove the appointment for ${patientName}?`)) {
      try {
        await api.deleteAppointment(id);
        setAppointments((prev) => prev.filter((apt) => apt.id !== id));
        showToast('warning', `Appointment ${id} for ${patientName} was removed.`);
      } catch (err) {
        console.error('Delete failed:', err);
        showToast('error', 'Failed to delete appointment.');
      }
    }
  };

  // Quick Status change from card dropdown
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await api.updateAppointment(id, { status: newStatus });
      setAppointments((prev) =>
        prev.map((apt) => (apt.id === id ? { ...apt, status: newStatus } : apt))
      );
      showToast('info', `Status for ${res.data.patientName} updated to "${newStatus}".`);
    } catch (err) {
      console.error('Status update failed:', err);
      showToast('error', 'Failed to update status.');
    }
  };

  // Reset to initial mock dataset
  const handleResetDemoData = async () => {
    if (window.confirm('Reset all appointment records back to the default demo data?')) {
      try {
        setIsLoading(true);
        const res = await api.resetToDefault();
        setAppointments(res.data);
        showToast('info', 'Database reset to initial demo appointments.');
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
              <HeartPulse size={24} />
            </div>
            <div>
              <h1 className="brand-title">
                Medi<span>Care</span>
              </h1>
              <p className="brand-tagline">Clinical Appointment & Patient Management</p>
            </div>
          </div>

          <div className="header-right-actions">
            <div className="system-status-indicator">
              <span className="pulse-dot"></span>
              <span>Clinical Registry Active</span>
            </div>

            <button
              type="button"
              onClick={handleOpenNewBooking}
              className="btn btn-primary"
              id="header-book-btn"
            >
              <Plus size={18} />
              <span>Book Appointment</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="app-main">
        <AppointmentList
          appointments={appointments}
          departments={departments}
          isLoading={isLoading}
          onEdit={handleEditAppointment}
          onDelete={handleDeleteAppointment}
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
            <AppointmentForm
              initialData={editingAppointment}
              departments={departments}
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
