import React, { useState, useEffect, useCallback } from 'react';
import {
  Briefcase,
  Plus,
  Building2,
  Sparkles,
  Search,
  Globe
} from 'lucide-react';
import api from './services/api';
import JobList from './components/JobList';
import JobForm from './components/JobForm';
import Message from './components/Message';
import './App.css';

export function App() {
  // Master state
  const [jobs, setJobs] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [workplaceTypes, setWorkplaceTypes] = useState([]);
  const [experienceLevels, setExperienceLevels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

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
      const [deptRes, workRes, expRes, jobsRes] = await Promise.all([
        api.getDepartments(),
        api.getWorkplaceTypes(),
        api.getExperienceLevels(),
        api.getJobs()
      ]);
      setDepartments(deptRes.data || []);
      setWorkplaceTypes(workRes.data || []);
      setExperienceLevels(expRes.data || []);
      setJobs(jobsRes.data || []);
    } catch (err) {
      console.error('Failed to load initial job portal data:', err);
      showToast('error', 'Failed to load job listings. Please refresh.');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open modal for posting new job
  const handleOpenNewJob = () => {
    setEditingJob(null);
    setIsModalOpen(true);
  };

  // Open modal for editing job
  const handleEditJob = (job) => {
    setEditingJob(job);
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingJob(null);
  };

  // Form submit handler (Create / Update)
  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingJob && editingJob.id) {
        // Update
        const res = await api.updateJob(editingJob.id, formData);
        setJobs((prev) =>
          prev.map((j) => (j.id === editingJob.id ? res.data : j))
        );
        showToast('success', `Job opening "${res.data.title}" at ${res.data.company} updated!`);
      } else {
        // Create
        const res = await api.createJob(formData);
        setJobs((prev) => [res.data, ...prev]);
        showToast('success', `New job opening "${res.data.title}" posted (${res.data.id})!`);
      }
      handleCloseModal();
    } catch (err) {
      console.error('Job form submission failed:', err);
      showToast('error', err.message || 'An error occurred while publishing job opening.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete job opening handler
  const handleDeleteJob = async (id) => {
    const target = jobs.find((j) => j.id === id);
    const label = target ? `${target.title} at ${target.company}` : 'this position';

    if (window.confirm(`Are you sure you want to remove the job opening for ${label}?`)) {
      try {
        await api.deleteJob(id);
        setJobs((prev) => prev.filter((j) => j.id !== id));
        showToast('warning', `Position ${id} (${label}) was removed.`);
      } catch (err) {
        console.error('Delete failed:', err);
        showToast('error', 'Failed to remove job opening.');
      }
    }
  };

  // Quick status change handler
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await api.updateJob(id, { status: newStatus });
      setJobs((prev) =>
        prev.map((j) => (j.id === id ? { ...j, status: newStatus } : j))
      );
      showToast('info', `Job status for ${id} changed to "${newStatus}".`);
    } catch (err) {
      console.error('Status update failed:', err);
      showToast('error', 'Failed to update job status.');
    }
  };

  // Reset to demo data
  const handleResetDemoData = async () => {
    if (window.confirm('Reset job portal listings back to default demo records?')) {
      try {
        setIsLoading(true);
        const res = await api.resetToDefault();
        setJobs(res.data);
        showToast('info', 'Database reset to initial demo job openings.');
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
              <Briefcase size={24} />
            </div>
            <div>
              <h1 className="brand-title">
                Talent<span>Pulse</span>
              </h1>
              <p className="brand-tagline">Modern Tech Job Portal & Recruitment Hub</p>
            </div>
          </div>

          <div className="header-right-actions">
            <div className="system-status-indicator">
              <span className="pulse-dot"></span>
              <span>Hiring Pipeline Live</span>
            </div>

            <button
              type="button"
              onClick={handleOpenNewJob}
              className="btn btn-primary"
              id="header-post-job-btn"
            >
              <Plus size={18} />
              <span>Post a Job</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="app-main">
        <JobList
          jobs={jobs}
          departments={departments}
          workplaceTypes={workplaceTypes}
          experienceLevels={experienceLevels}
          isLoading={isLoading}
          onEdit={handleEditJob}
          onDelete={handleDeleteJob}
          onStatusChange={handleStatusChange}
          onOpenJobModal={handleOpenNewJob}
          onResetDemoData={handleResetDemoData}
        />
      </main>

      {/* Modal Dialog for Posting / Editing Job */}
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
            <JobForm
              initialData={editingJob}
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
