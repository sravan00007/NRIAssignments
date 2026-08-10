/**
 * Restaurant Table Reservation API Service
 * Communicates with the Express & MongoDB backend (http://localhost:5002/api/reservations)
 * with robust offline fallback to localStorage.
 */

const API_BASE_URL = 'http://localhost:5002/api/reservations';
const STORAGE_KEY = 'aura_bistro_reservations_data';

// Available Dining Areas & Ambience
export const TABLE_AREAS = [
  {
    id: 'Main Dining Room',
    name: 'Main Dining Room',
    icon: 'UtensilsCrossed',
    capacity: '2 - 8 guests',
    description: 'Vibrant chandelier hall with live acoustic music'
  },
  {
    id: 'Rooftop Lounge',
    name: 'Rooftop Lounge',
    icon: 'Moon',
    capacity: '2 - 6 guests',
    description: 'Panoramic skyline view with cocktail service'
  },
  {
    id: 'Garden Patio',
    name: 'Garden Patio',
    icon: 'Trees',
    capacity: '2 - 10 guests',
    description: 'Al fresco dining surrounded by botanical greenery & fire pits'
  },
  {
    id: 'Private Dining Suite',
    name: 'Private Dining Suite',
    icon: 'Crown',
    capacity: '6 - 20 guests',
    description: 'Exclusive enclosed salon with dedicated butler & AV system'
  },
  {
    id: "Chef's Table",
    name: "Chef's Table",
    icon: 'Sparkles',
    capacity: '2 - 6 guests',
    description: 'Front-row kitchen counter with multi-course live tasting'
  },
  {
    id: 'Bar & High-Tops',
    name: 'Bar & High-Tops',
    icon: 'Wine',
    capacity: '1 - 4 guests',
    description: 'Artisanal mixology counter with tapas & small plates'
  }
];

export const OCCASIONS = [
  'Casual Dining',
  'Birthday',
  'Anniversary',
  'Business Dinner',
  'Date Night',
  'Family Gathering'
];

// Initial mock reservations
const INITIAL_RESERVATIONS = [
  {
    id: 'RES-1001',
    customerName: 'Eleanor Vance',
    customerPhone: '+1 (555) 432-8901',
    customerEmail: 'eleanor.vance@example.com',
    guestCount: 2,
    tableArea: 'Rooftop Lounge',
    tableNumber: 'Table R-04',
    reservationDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    reservationTime: '07:30 PM',
    occasion: 'Anniversary',
    specialRequests: 'Window view table and celebratory champagne flutes requested.',
    isVIP: true,
    status: 'Confirmed',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'RES-1002',
    customerName: 'Marcus Sterling',
    customerPhone: '+1 (555) 890-4321',
    customerEmail: 'marcus.s@luxurygroup.com',
    guestCount: 6,
    tableArea: 'Private Dining Suite',
    tableNumber: 'Suite P-01',
    reservationDate: new Date().toISOString().split('T')[0],
    reservationTime: '08:00 PM',
    occasion: 'Business Dinner',
    specialRequests: 'Quiet area with AV presentation setup and sparkling water.',
    isVIP: true,
    status: 'Seated',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'RES-1003',
    customerName: 'Chloe Bennett',
    customerPhone: '+1 (555) 345-6789',
    customerEmail: 'chloe.b@example.com',
    guestCount: 4,
    tableArea: 'Garden Patio',
    tableNumber: 'Patio G-08',
    reservationDate: new Date().toISOString().split('T')[0],
    reservationTime: '06:30 PM',
    occasion: 'Birthday',
    specialRequests: 'One guest has severe peanut allergy. Outdoor heater please.',
    isVIP: false,
    status: 'Confirmed',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'RES-1004',
    customerName: 'Julian Rossi',
    customerPhone: '+1 (555) 678-9012',
    customerEmail: 'julian.rossi@example.com',
    guestCount: 2,
    tableArea: "Chef's Table",
    tableNumber: 'Chef Counter 02',
    reservationDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    reservationTime: '07:00 PM',
    occasion: 'Date Night',
    specialRequests: '7-course tasting menu with sommelier wine pairing.',
    isVIP: false,
    status: 'Completed',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
  }
];

// Fallback Local Storage Methods
const getStoredReservations = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_RESERVATIONS));
      return INITIAL_RESERVATIONS;
    }
    return JSON.parse(raw);
  } catch (error) {
    return INITIAL_RESERVATIONS;
  }
};

const saveReservations = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (error) {
    console.error('LocalStorage save error:', error);
  }
};

/**
 * Public REST Client
 */
export const api = {
  // Fetch all reservations
  async getReservations() {
    try {
      const response = await fetch(API_BASE_URL, {
        signal: AbortSignal.timeout(3000)
      });
      if (response.ok) {
        const json = await response.json();
        saveReservations(json.data || []);
        return { data: json.data || [], success: true, source: 'mongodb' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, falling back to cached local storage.', e.message);
    }
    return { data: getStoredReservations(), success: true, source: 'local' };
  },

  // Fetch reservation by ID
  async getReservationById(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        signal: AbortSignal.timeout(3000)
      });
      if (response.ok) {
        const json = await response.json();
        return { data: json.data, success: true, source: 'mongodb' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, finding in local cache.');
    }
    const list = getStoredReservations();
    const found = list.find((r) => r.id === id || r.customId === id);
    if (!found) throw new Error(`Reservation ${id} not found.`);
    return { data: found, success: true, source: 'local' };
  },

  // Create a new reservation
  async createReservation(reservationData) {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reservationData),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        const current = getStoredReservations();
        saveReservations([json.data, ...current]);
        return { data: json.data, success: true, message: json.message || 'Table booked in MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, saving locally.', e.message);
    }

    // Local fallback
    const current = getStoredReservations();
    const newReservation = {
      ...reservationData,
      id: `RES-${Math.floor(1000 + Math.random() * 9000)}`,
      status: reservationData.status || 'Confirmed',
      createdAt: new Date().toISOString()
    };
    saveReservations([newReservation, ...current]);
    return { data: newReservation, success: true, message: 'Table booked successfully!' };
  },

  // Update reservation
  async updateReservation(id, updatedFields) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        const current = getStoredReservations();
        const updated = current.map((r) => (r.id === id || r.customId === id ? json.data : r));
        saveReservations(updated);
        return { data: json.data, success: true, message: json.message || 'Updated in MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, updating locally.', e.message);
    }

    // Local fallback
    const current = getStoredReservations();
    const idx = current.findIndex((r) => r.id === id || r.customId === id);
    if (idx === -1) throw new Error(`Reservation ${id} not found.`);
    const updated = { ...current[idx], ...updatedFields, updatedAt: new Date().toISOString() };
    current[idx] = updated;
    saveReservations(current);
    return { data: updated, success: true, message: 'Reservation updated successfully!' };
  },

  // Delete reservation
  async deleteReservation(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const current = getStoredReservations();
        saveReservations(current.filter((r) => r.id !== id && r.customId !== id));
        return { success: true, message: 'Deleted from MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, deleting locally.', e.message);
    }

    // Local fallback
    const current = getStoredReservations();
    saveReservations(current.filter((r) => r.id !== id && r.customId !== id));
    return { success: true, message: 'Reservation cancelled successfully!' };
  },

  // Get Dining Areas
  async getTableAreas() {
    return { data: TABLE_AREAS, success: true };
  },

  // Reset to initial demo dataset
  async resetToDefault() {
    try {
      const response = await fetch(`${API_BASE_URL}/seed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        saveReservations(json.data);
        return { data: json.data, success: true, message: 'Database reseeded successfully!' };
      }
    } catch (e) {
      console.warn('[API Client] Seed offline, resetting local storage.');
    }
    saveReservations(INITIAL_RESERVATIONS);
    return { data: INITIAL_RESERVATIONS, success: true, message: 'Demo data restored.' };
  }
};

export default api;
