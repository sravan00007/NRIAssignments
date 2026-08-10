/**
 * Medical Appointment API Service
 * Connects seamlessly to the Express & MongoDB backend (http://localhost:5000/api/appointments)
 * with automatic fallback to localStorage if the backend is offline.
 */

const API_BASE_URL = 'http://localhost:5001/api/appointments';
const STORAGE_KEY = 'medicare_appointments_data';

// Master clinical departments with doctor assignments
export const DEPARTMENTS = [
  {
    id: 'cardiology',
    name: 'Cardiology',
    icon: 'HeartPulse',
    description: 'Heart and cardiovascular care',
    doctors: [
      { id: 'dr-sarah-jenkins', name: 'Dr. Sarah Jenkins', title: 'Senior Cardiologist, MD', rating: '4.9', experience: '14 yrs' },
      { id: 'dr-marcus-vance', name: 'Dr. Marcus Vance', title: 'Interventional Cardiologist', rating: '4.8', experience: '10 yrs' }
    ]
  },
  {
    id: 'neurology',
    name: 'Neurology',
    icon: 'Brain',
    description: 'Brain, spine, and nerve disorders',
    doctors: [
      { id: 'dr-elena-rostova', name: 'Dr. Elena Rostova', title: 'Chief Neurologist, PhD', rating: '5.0', experience: '18 yrs' },
      { id: 'dr-alan-turing', name: 'Dr. Alan Turing', title: 'Clinical Neurophysiologist', rating: '4.7', experience: '8 yrs' }
    ]
  },
  {
    id: 'orthopedics',
    name: 'Orthopedics',
    icon: 'Bone',
    description: 'Bone, joint, and musculoskeletal health',
    doctors: [
      { id: 'dr-david-chen', name: 'Dr. David Chen', title: 'Orthopedic Surgeon, MD', rating: '4.9', experience: '12 yrs' },
      { id: 'dr-maya-lin', name: 'Dr. Maya Lin', title: 'Sports Medicine Specialist', rating: '4.8', experience: '9 yrs' }
    ]
  },
  {
    id: 'pediatrics',
    name: 'Pediatrics',
    icon: 'Baby',
    description: 'Infant, child, and adolescent care',
    doctors: [
      { id: 'dr-sophia-martinez', name: 'Dr. Sophia Martinez', title: 'Pediatric Specialist, MD', rating: '4.9', experience: '11 yrs' },
      { id: 'dr-lucas-gray', name: 'Dr. Lucas Gray', title: 'General Pediatrician', rating: '4.7', experience: '7 yrs' }
    ]
  },
  {
    id: 'general-medicine',
    name: 'General Medicine',
    icon: 'Stethoscope',
    description: 'Primary care and wellness checkups',
    doctors: [
      { id: 'dr-robert-kim', name: 'Dr. Robert Kim', title: 'Internal Medicine, MD', rating: '4.8', experience: '16 yrs' },
      { id: 'dr-priya-sharma', name: 'Dr. Priya Sharma', title: 'Family Physician, MBBS', rating: '4.9', experience: '13 yrs' }
    ]
  },
  {
    id: 'dermatology',
    name: 'Dermatology',
    icon: 'Sparkles',
    description: 'Skin, hair, and aesthetic dermatology',
    doctors: [
      { id: 'dr-clara-oswald', name: 'Dr. Clara Oswald', title: 'Consultant Dermatologist', rating: '4.8', experience: '10 yrs' }
    ]
  }
];

// Fallback initial appointments
const INITIAL_APPOINTMENTS = [
  {
    id: 'APT-1001',
    patientName: 'Alexander Hayes',
    patientAge: 42,
    patientGender: 'Male',
    patientPhone: '+1 (555) 234-8901',
    patientEmail: 'alex.hayes@example.com',
    departmentId: 'cardiology',
    departmentName: 'Cardiology',
    doctorId: 'dr-sarah-jenkins',
    doctorName: 'Dr. Sarah Jenkins',
    appointmentDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    appointmentTime: '10:00 AM',
    reason: 'Routine ECG checkup and mild chest tightness after exercise',
    isEmergency: false,
    status: 'Scheduled',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'APT-1002',
    patientName: 'Seraphina Vance',
    patientAge: 29,
    patientGender: 'Female',
    patientPhone: '+1 (555) 890-1234',
    patientEmail: 'seraphina.v@example.com',
    departmentId: 'neurology',
    departmentName: 'Neurology',
    doctorId: 'dr-elena-rostova',
    doctorName: 'Dr. Elena Rostova',
    appointmentDate: new Date().toISOString().split('T')[0],
    appointmentTime: '02:30 PM',
    reason: 'Persistent migraine accompanied by visual aura for 3 days',
    isEmergency: true,
    status: 'In-Progress',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'APT-1003',
    patientName: 'Ethan Reynolds',
    patientAge: 19,
    patientGender: 'Male',
    patientPhone: '+1 (555) 456-7890',
    patientEmail: 'ethan.r@example.com',
    departmentId: 'orthopedics',
    departmentName: 'Orthopedics',
    doctorId: 'dr-david-chen',
    doctorName: 'Dr. David Chen',
    appointmentDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    appointmentTime: '11:15 AM',
    reason: 'Right ankle ligament sprain during basketball practice',
    isEmergency: false,
    status: 'Completed',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'APT-1004',
    patientName: 'Emma Watson',
    patientAge: 7,
    patientGender: 'Female',
    patientPhone: '+1 (555) 345-6789',
    patientEmail: 'parent.watson@example.com',
    departmentId: 'pediatrics',
    departmentName: 'Pediatrics',
    doctorId: 'dr-sophia-martinez',
    doctorName: 'Dr. Sophia Martinez',
    appointmentDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    appointmentTime: '09:00 AM',
    reason: 'Annual developmental milestones checkup and vaccination',
    isEmergency: false,
    status: 'Scheduled',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
  }
];

// Fallback LocalStorage Helpers
const getStoredAppointments = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_APPOINTMENTS));
      return INITIAL_APPOINTMENTS;
    }
    return JSON.parse(raw);
  } catch (error) {
    return INITIAL_APPOINTMENTS;
  }
};

const saveAppointments = (appointments) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

/**
 * Public API client linked to MongoDB
 */
export const api = {
  // Fetch all appointments (from MongoDB with fallback)
  async getAppointments() {
    try {
      const response = await fetch(API_BASE_URL, {
        signal: AbortSignal.timeout(3000)
      });
      if (response.ok) {
        const json = await response.json();
        // Sync retrieved MongoDB data to local cache
        saveAppointments(json.data || []);
        return { data: json.data || [], success: true, source: 'mongodb' };
      }
    } catch (e) {
      console.warn('[API Client] Backend server unreachable, falling back to local storage cache.', e.message);
    }
    return { data: getStoredAppointments(), success: true, source: 'local' };
  },

  // Fetch appointment by ID
  async getAppointmentById(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        signal: AbortSignal.timeout(3000)
      });
      if (response.ok) {
        const json = await response.json();
        return { data: json.data, success: true, source: 'mongodb' };
      }
    } catch (e) {
      console.warn('[API Client] Backend unreachable for getById, checking local cache.');
    }
    const localList = getStoredAppointments();
    const found = localList.find((a) => a.id === id || a.customId === id);
    if (!found) throw new Error(`Appointment ${id} not found.`);
    return { data: found, success: true, source: 'local' };
  },

  // Create a new appointment
  async createAppointment(appointmentData) {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentData),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        // Also sync locally
        const current = getStoredAppointments();
        saveAppointments([json.data, ...current]);
        return { data: json.data, success: true, message: json.message || 'Booked in MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend unreachable, creating locally.', e.message);
    }

    // Local fallback
    const current = getStoredAppointments();
    const newAppointment = {
      ...appointmentData,
      id: `APT-${Math.floor(1000 + Math.random() * 9000)}`,
      status: appointmentData.status || 'Scheduled',
      createdAt: new Date().toISOString()
    };
    saveAppointments([newAppointment, ...current]);
    return { data: newAppointment, success: true, message: 'Booked successfully!' };
  },

  // Update appointment
  async updateAppointment(id, updatedFields) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        const current = getStoredAppointments();
        const updated = current.map((a) => (a.id === id || a.customId === id ? json.data : a));
        saveAppointments(updated);
        return { data: json.data, success: true, message: json.message || 'Updated in MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend unreachable, updating locally.', e.message);
    }

    // Local fallback
    const current = getStoredAppointments();
    const idx = current.findIndex((a) => a.id === id || a.customId === id);
    if (idx === -1) throw new Error(`Appointment ${id} not found.`);
    const updated = { ...current[idx], ...updatedFields, updatedAt: new Date().toISOString() };
    current[idx] = updated;
    saveAppointments(current);
    return { data: updated, success: true, message: 'Updated successfully!' };
  },

  // Delete appointment
  async deleteAppointment(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const current = getStoredAppointments();
        saveAppointments(current.filter((a) => a.id !== id && a.customId !== id));
        return { success: true, message: 'Deleted from MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend unreachable, deleting locally.', e.message);
    }

    // Local fallback
    const current = getStoredAppointments();
    saveAppointments(current.filter((a) => a.id !== id && a.customId !== id));
    return { success: true, message: 'Appointment removed successfully!' };
  },

  // Get departments
  async getDepartments() {
    return { data: DEPARTMENTS, success: true };
  },

  // Reset demo data / seed
  async resetToDefault() {
    try {
      const response = await fetch(`${API_BASE_URL}/seed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        saveAppointments(json.data);
        return { data: json.data, success: true, message: 'Database reseeded successfully!' };
      }
    } catch (e) {
      console.warn('[API Client] Seed endpoint unreachable, resetting locally.');
    }
    saveAppointments(INITIAL_APPOINTMENTS);
    return { data: INITIAL_APPOINTMENTS, success: true, message: 'Local storage reset to demo data.' };
  }
};

export default api;
