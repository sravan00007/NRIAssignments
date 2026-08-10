/**
 * Habit Tracker API Service
 * Connects to the Express & MongoDB backend (http://localhost:5005/api/habits)
 * with automatic fallback to localStorage.
 */

const API_BASE_URL = 'http://localhost:5005/api/habits';
const STORAGE_KEY = 'habitpulse_habits_data';

export const CATEGORIES = [
  'Health & Fitness',
  'Productivity',
  'Mindfulness',
  'Learning',
  'Finance',
  'Lifestyle'
];

export const FREQUENCIES = ['Daily', 'Weekdays', 'Weekends', '3x / Week', 'Weekly'];

export const TIMES_OF_DAY = ['Morning', 'Afternoon', 'Evening', 'Anytime'];

export const PRIORITIES = ['High', 'Medium', 'Low'];

// Helpers for dates
export const getPastDateStr = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const getTodayDateStr = () => new Date().toISOString().split('T')[0];

// Initial mock habits for fallback
const INITIAL_HABITS = [
  {
    id: 'HAB-1001',
    title: 'Daily 5km Morning Run',
    description: 'Boost cardiovascular fitness and morning dopamine with a steady 5km run before work.',
    category: 'Health & Fitness',
    frequency: 'Daily',
    timeOfDay: 'Morning',
    priority: 'High',
    targetDaysPerWeek: 7,
    currentStreak: 6,
    bestStreak: 14,
    completedDates: [
      getPastDateStr(0),
      getPastDateStr(1),
      getPastDateStr(2),
      getPastDateStr(3),
      getPastDateStr(4),
      getPastDateStr(5),
      getPastDateStr(8),
      getPastDateStr(9)
    ],
    color: '#10b981',
    status: 'Active',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: 'HAB-1002',
    title: 'Read 30 Pages of Non-Fiction',
    description: 'Continuous knowledge acquisition across software architecture, psychology, and biographies.',
    category: 'Learning',
    frequency: 'Daily',
    timeOfDay: 'Evening',
    priority: 'High',
    targetDaysPerWeek: 7,
    currentStreak: 12,
    bestStreak: 21,
    completedDates: [
      getPastDateStr(0),
      getPastDateStr(1),
      getPastDateStr(2),
      getPastDateStr(3),
      getPastDateStr(4),
      getPastDateStr(5),
      getPastDateStr(6),
      getPastDateStr(7),
      getPastDateStr(8),
      getPastDateStr(9),
      getPastDateStr(10),
      getPastDateStr(11)
    ],
    color: '#6366f1',
    status: 'Active',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: 'HAB-1003',
    title: '2-Hour Deep Work & Focused Coding',
    description: 'Distraction-free high-leverage software engineering and algorithm problem solving.',
    category: 'Productivity',
    frequency: 'Weekdays',
    timeOfDay: 'Morning',
    priority: 'High',
    targetDaysPerWeek: 5,
    currentStreak: 4,
    bestStreak: 18,
    completedDates: [
      getPastDateStr(0),
      getPastDateStr(1),
      getPastDateStr(2),
      getPastDateStr(3),
      getPastDateStr(7),
      getPastDateStr(8)
    ],
    color: '#f59e0b',
    status: 'Active',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'HAB-1004',
    title: 'Mindfulness Meditation & Breathwork',
    description: '15 minutes of Box Breathing and Vipassana meditation to clear mental fog.',
    category: 'Mindfulness',
    frequency: 'Daily',
    timeOfDay: 'Morning',
    priority: 'Medium',
    targetDaysPerWeek: 7,
    currentStreak: 3,
    bestStreak: 9,
    completedDates: [
      getPastDateStr(0),
      getPastDateStr(1),
      getPastDateStr(2),
      getPastDateStr(5),
      getPastDateStr(6)
    ],
    color: '#8b5cf6',
    status: 'Active',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'HAB-1005',
    title: 'Track Daily Expenses & Investments',
    description: 'Review personal runway, budget allocation, and portfolio rebalancing.',
    category: 'Finance',
    frequency: 'Daily',
    timeOfDay: 'Evening',
    priority: 'Medium',
    targetDaysPerWeek: 7,
    currentStreak: 2,
    bestStreak: 30,
    completedDates: [
      getPastDateStr(0),
      getPastDateStr(1),
      getPastDateStr(4)
    ],
    color: '#06b6d4',
    status: 'Active',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];

// LocalStorage helpers
const getStoredHabits = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_HABITS));
      return INITIAL_HABITS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_HABITS;
  }
};

const saveHabits = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('LocalStorage save error:', e);
  }
};

/**
 * Public REST Client
 */
export const api = {
  // Fetch all habits
  async getHabits() {
    try {
      const response = await fetch(API_BASE_URL, {
        signal: AbortSignal.timeout(3000)
      });
      if (response.ok) {
        const json = await response.json();
        saveHabits(json.data || []);
        return { data: json.data || [], success: true, source: 'mongodb' };
      }
    } catch (e) {
      console.warn('[API Client] Habit backend offline, using local cache.', e.message);
    }
    return { data: getStoredHabits(), success: true, source: 'local' };
  },

  // Fetch single habit by ID
  async getHabitById(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        signal: AbortSignal.timeout(3000)
      });
      if (response.ok) {
        const json = await response.json();
        return { data: json.data, success: true, source: 'mongodb' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, searching local storage.');
    }
    const list = getStoredHabits();
    const found = list.find((h) => h.id === id || h.customId === id);
    if (!found) throw new Error(`Habit ${id} not found.`);
    return { data: found, success: true, source: 'local' };
  },

  // Create new habit
  async createHabit(habitData) {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(habitData),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        const current = getStoredHabits();
        saveHabits([json.data, ...current]);
        return { data: json.data, success: true, message: json.message || 'Habit created in MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, saving locally.', e.message);
    }

    // Local fallback
    const current = getStoredHabits();
    const newHabit = {
      ...habitData,
      id: `HAB-${Math.floor(1000 + Math.random() * 9000)}`,
      currentStreak: 0,
      bestStreak: 0,
      completedDates: [],
      targetDaysPerWeek: Number(habitData.targetDaysPerWeek) || 7,
      status: habitData.status || 'Active',
      createdAt: new Date().toISOString()
    };
    saveHabits([newHabit, ...current]);
    return { data: newHabit, success: true, message: 'Habit created successfully!' };
  },

  // Update existing habit
  async updateHabit(id, updatedFields) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        const current = getStoredHabits();
        const updated = current.map((h) => (h.id === id || h.customId === id ? json.data : h));
        saveHabits(updated);
        return { data: json.data, success: true, message: json.message || 'Updated in MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, updating locally.', e.message);
    }

    // Local fallback
    const current = getStoredHabits();
    const idx = current.findIndex((h) => h.id === id || h.customId === id);
    if (idx === -1) throw new Error(`Habit ${id} not found.`);

    const updated = {
      ...current[idx],
      ...updatedFields,
      updatedAt: new Date().toISOString()
    };
    current[idx] = updated;
    saveHabits(current);
    return { data: updated, success: true, message: 'Habit updated successfully!' };
  },

  // Toggle date completion
  async toggleHabitDate(id, dateStr) {
    const targetDate = dateStr || getTodayDateStr();
    try {
      const response = await fetch(`${API_BASE_URL}/${id}/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: targetDate }),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        const current = getStoredHabits();
        const updated = current.map((h) => (h.id === id || h.customId === id ? json.data : h));
        saveHabits(updated);
        return { data: json.data, success: true, message: json.message };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, toggling locally.', e.message);
    }

    // Local fallback toggle
    const current = getStoredHabits();
    const idx = current.findIndex((h) => h.id === id || h.customId === id);
    if (idx === -1) throw new Error(`Habit ${id} not found.`);

    let completedDates = [...(current[idx].completedDates || [])];
    const isCompleted = completedDates.includes(targetDate);

    if (isCompleted) {
      completedDates = completedDates.filter((d) => d !== targetDate);
    } else {
      completedDates.push(targetDate);
    }

    const streak = completedDates.length;
    const updated = {
      ...current[idx],
      completedDates,
      currentStreak: streak,
      bestStreak: Math.max(current[idx].bestStreak || 0, streak),
      updatedAt: new Date().toISOString()
    };
    current[idx] = updated;
    saveHabits(current);
    return { data: updated, success: true, message: isCompleted ? 'Marked incomplete' : 'Completed! 🔥' };
  },

  // Delete habit
  async deleteHabit(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const current = getStoredHabits();
        saveHabits(current.filter((h) => h.id !== id && h.customId !== id));
        return { success: true, message: 'Deleted from MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, deleting locally.', e.message);
    }

    // Local fallback
    const current = getStoredHabits();
    saveHabits(current.filter((h) => h.id !== id && h.customId !== id));
    return { success: true, message: 'Habit deleted successfully!' };
  },

  // Metadata accessors
  async getCategories() {
    return { data: CATEGORIES, success: true };
  },
  async getFrequencies() {
    return { data: FREQUENCIES, success: true };
  },
  async getTimesOfDay() {
    return { data: TIMES_OF_DAY, success: true };
  },
  async getPriorities() {
    return { data: PRIORITIES, success: true };
  },

  // Reset demo dataset
  async resetToDefault() {
    try {
      const response = await fetch(`${API_BASE_URL}/seed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        saveHabits(json.data);
        return { data: json.data, success: true, message: 'Database reseeded with habits!' };
      }
    } catch (e) {
      console.warn('[API Client] Seed offline, resetting locally.');
    }
    saveHabits(INITIAL_HABITS);
    return { data: INITIAL_HABITS, success: true, message: 'Demo habits restored.' };
  }
};

export default api;
