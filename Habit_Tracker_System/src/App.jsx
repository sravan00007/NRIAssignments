import React, { useState, useEffect, useCallback } from 'react';
import {
  Flame,
  Plus,
  Target,
  Sparkles,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import api from './services/api';
import HabitList from './components/HabitList';
import HabitForm from './components/HabitForm';
import Message from './components/Message';
import './App.css';

export function App() {
  // Master state
  const [habits, setHabits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [frequencies, setFrequencies] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);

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
      const [catRes, freqRes, prioRes, habitsRes] = await Promise.all([
        api.getCategories(),
        api.getFrequencies(),
        api.getPriorities(),
        api.getHabits()
      ]);
      setCategories(catRes.data || []);
      setFrequencies(freqRes.data || []);
      setPriorities(prioRes.data || []);
      setHabits(habitsRes.data || []);
    } catch (err) {
      console.error('Failed to load initial habit tracker data:', err);
      showToast('error', 'Failed to load habits. Please refresh.');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open modal for new habit
  const handleOpenNewHabit = () => {
    setEditingHabit(null);
    setIsModalOpen(true);
  };

  // Open modal for editing habit
  const handleEditHabit = (habit) => {
    setEditingHabit(habit);
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingHabit(null);
  };

  // Form submit handler (Create / Update)
  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingHabit && editingHabit.id) {
        // Update
        const res = await api.updateHabit(editingHabit.id, formData);
        setHabits((prev) =>
          prev.map((h) => (h.id === editingHabit.id ? res.data : h))
        );
        showToast('success', `Habit "${res.data.title}" updated!`);
      } else {
        // Create
        const res = await api.createHabit(formData);
        setHabits((prev) => [res.data, ...prev]);
        showToast('success', `Habit "${res.data.title}" created (${res.data.id})! 🔥`);
      }
      handleCloseModal();
    } catch (err) {
      console.error('Habit form submission failed:', err);
      showToast('error', err.message || 'An error occurred while saving habit.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle completion date
  const handleToggleDate = async (id, dateStr) => {
    try {
      const res = await api.toggleHabitDate(id, dateStr);
      setHabits((prev) =>
        prev.map((h) => (h.id === id ? res.data : h))
      );
      showToast('info', res.message || 'Habit completion updated.');
    } catch (err) {
      console.error('Toggle date failed:', err);
      showToast('error', 'Failed to toggle habit completion.');
    }
  };

  // Delete habit handler
  const handleDeleteHabit = async (id) => {
    const target = habits.find((h) => h.id === id);
    const label = target ? target.title : 'this habit';

    if (window.confirm(`Are you sure you want to delete the habit "${label}" and its streak history?`)) {
      try {
        await api.deleteHabit(id);
        setHabits((prev) => prev.filter((h) => h.id !== id));
        showToast('warning', `Habit ${id} (${label}) was deleted.`);
      } catch (err) {
        console.error('Delete failed:', err);
        showToast('error', 'Failed to delete habit.');
      }
    }
  };

  // Quick status change handler
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await api.updateHabit(id, { status: newStatus });
      setHabits((prev) =>
        prev.map((h) => (h.id === id ? { ...h, status: newStatus } : h))
      );
      showToast('info', `Habit status for ${id} changed to "${newStatus}".`);
    } catch (err) {
      console.error('Status update failed:', err);
      showToast('error', 'Failed to update habit status.');
    }
  };

  // Reset to demo data
  const handleResetDemoData = async () => {
    if (window.confirm('Reset all habits back to default demo routines and streaks?')) {
      try {
        setIsLoading(true);
        const res = await api.resetToDefault();
        setHabits(res.data);
        showToast('info', 'Database reset to initial demo habits.');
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
              <Flame size={24} className="animate-flicker" />
            </div>
            <div>
              <h1 className="brand-title">
                Habit<span>Pulse</span>
              </h1>
              <p className="brand-tagline">Daily Routines, Micro-Habits & Unstoppable Streaks</p>
            </div>
          </div>

          <div className="header-right-actions">
            <div className="system-status-indicator">
              <span className="pulse-dot"></span>
              <span>Streaks Engine Live</span>
            </div>

            <button
              type="button"
              onClick={handleOpenNewHabit}
              className="btn btn-primary"
              id="header-add-habit-btn"
            >
              <Plus size={18} />
              <span>New Habit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="app-main">
        <HabitList
          habits={habits}
          categories={categories}
          frequencies={frequencies}
          priorities={priorities}
          isLoading={isLoading}
          onEdit={handleEditHabit}
          onDelete={handleDeleteHabit}
          onStatusChange={handleStatusChange}
          onToggleDate={handleToggleDate}
          onOpenHabitModal={handleOpenNewHabit}
          onResetDemoData={handleResetDemoData}
        />
      </main>

      {/* Modal Dialog for Creating / Editing Habit */}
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
            <HabitForm
              initialData={editingHabit}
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
