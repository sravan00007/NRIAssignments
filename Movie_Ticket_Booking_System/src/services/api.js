/**
 * Cinema Ticket Booking API Service
 * Connects to the Express & MongoDB backend (http://localhost:5003/api/bookings)
 * with automatic fallback to localStorage.
 */

const API_BASE_URL = 'http://localhost:5003/api/bookings';
const STORAGE_KEY = 'cinepass_movie_bookings_data';

// Master movies catalog
export const MOVIES = [
  {
    id: 'oppenheimer',
    title: 'Oppenheimer',
    genre: 'Drama / Biopic',
    duration: '3h 00m',
    rating: '8.9',
    ageRating: 'R',
    basePrice: 20.00,
    experience: 'IMAX 3D',
    posterColor: 'from-amber-600 to-rose-900',
    description: 'The story of American scientist J. Robert Oppenheimer and his role in the Manhattan Project.'
  },
  {
    id: 'dune-2',
    title: 'Dune: Part Two',
    genre: 'Sci-Fi / Adventure',
    duration: '2h 46m',
    rating: '8.6',
    ageRating: 'PG-13',
    basePrice: 18.50,
    experience: 'Dolby Cinema',
    posterColor: 'from-orange-600 to-amber-900',
    description: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators.'
  },
  {
    id: 'spider-verse',
    title: 'Spider-Man: Across the Spider-Verse',
    genre: 'Animation / Action',
    duration: '2h 20m',
    rating: '8.7',
    ageRating: 'PG',
    basePrice: 16.50,
    experience: '4DX',
    posterColor: 'from-fuchsia-600 to-blue-900',
    description: 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People.'
  },
  {
    id: 'inception',
    title: 'Inception',
    genre: 'Sci-Fi / Thriller',
    duration: '2h 28m',
    rating: '8.8',
    ageRating: 'PG-13',
    basePrice: 18.00,
    experience: 'IMAX 3D',
    posterColor: 'from-cyan-600 to-slate-900',
    description: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task.'
  },
  {
    id: 'dark-knight',
    title: 'The Dark Knight',
    genre: 'Action / Crime',
    duration: '2h 32m',
    rating: '9.0',
    ageRating: 'PG-13',
    basePrice: 17.00,
    experience: 'VIP Lounge',
    posterColor: 'from-blue-700 to-slate-950',
    description: 'Batman must accept one of the greatest psychological and physical tests to fight the Joker.'
  },
  {
    id: 'interstellar',
    title: 'Interstellar',
    genre: 'Sci-Fi / Adventure',
    duration: '2h 49m',
    rating: '8.7',
    ageRating: 'PG-13',
    basePrice: 19.00,
    experience: 'IMAX 3D',
    posterColor: 'from-indigo-600 to-slate-900',
    description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity survival.'
  }
];

export const SCREENS = [
  'Screen 1 (IMAX 70mm)',
  'Screen 2 (Dolby Atmos)',
  'Screen 3 (VIP Lounge)',
  'Screen 4 (4DX Experience)'
];

// Initial mock bookings
const INITIAL_BOOKINGS = [
  {
    id: 'TKT-1001',
    customerName: 'Christopher Nolan',
    customerPhone: '+1 (555) 789-0123',
    customerEmail: 'c.nolan@cinema.org',
    movieTitle: 'Oppenheimer',
    movieGenre: 'Drama / Biopic',
    theaterScreen: 'Screen 1 (IMAX 70mm)',
    experienceType: 'IMAX 3D',
    showDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    showTime: '07:30 PM',
    seatNumbers: ['F-12', 'F-13'],
    ticketCount: 2,
    ticketPrice: 20.00,
    totalAmount: 40.00,
    paymentStatus: 'Paid',
    status: 'Confirmed',
    isVIP: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'TKT-1002',
    customerName: 'Zendaya Coleman',
    customerPhone: '+1 (555) 890-4321',
    customerEmail: 'zendaya@hollywood.com',
    movieTitle: 'Dune: Part Two',
    movieGenre: 'Sci-Fi / Adventure',
    theaterScreen: 'Screen 2 (Dolby Atmos)',
    experienceType: 'Dolby Cinema',
    showDate: new Date().toISOString().split('T')[0],
    showTime: '08:15 PM',
    seatNumbers: ['E-07', 'E-08', 'E-09', 'E-10'],
    ticketCount: 4,
    ticketPrice: 18.50,
    totalAmount: 74.00,
    paymentStatus: 'Paid',
    status: 'Checked-In',
    isVIP: true,
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'TKT-1003',
    customerName: 'Miles Morales',
    customerPhone: '+1 (555) 345-6789',
    customerEmail: 'miles.m@spiderverse.io',
    movieTitle: 'Spider-Man: Across the Spider-Verse',
    movieGenre: 'Animation / Action',
    theaterScreen: 'Screen 4 (4DX Experience)',
    experienceType: '4DX',
    showDate: new Date().toISOString().split('T')[0],
    showTime: '05:00 PM',
    seatNumbers: ['D-05', 'D-06'],
    ticketCount: 2,
    ticketPrice: 22.00,
    totalAmount: 44.00,
    paymentStatus: 'Paid',
    status: 'Confirmed',
    isVIP: false,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'TKT-1004',
    customerName: 'Arthur Fleck',
    customerPhone: '+1 (555) 678-9012',
    customerEmail: 'arthur.f@gotham.city',
    movieTitle: 'The Dark Knight',
    movieGenre: 'Action / Crime',
    theaterScreen: 'Screen 3 (VIP Lounge)',
    experienceType: 'VIP Lounge',
    showDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    showTime: '09:00 PM',
    seatNumbers: ['C-01'],
    ticketCount: 1,
    ticketPrice: 24.00,
    totalAmount: 24.00,
    paymentStatus: 'Paid',
    status: 'Completed',
    isVIP: true,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
  }
];

// Fallback Local Storage Methods
const getStoredBookings = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_BOOKINGS));
      return INITIAL_BOOKINGS;
    }
    return JSON.parse(raw);
  } catch (error) {
    return INITIAL_BOOKINGS;
  }
};

const saveBookings = (list) => {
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
  // Fetch all ticket bookings
  async getBookings() {
    try {
      const response = await fetch(API_BASE_URL, {
        signal: AbortSignal.timeout(3000)
      });
      if (response.ok) {
        const json = await response.json();
        saveBookings(json.data || []);
        return { data: json.data || [], success: true, source: 'mongodb' };
      }
    } catch (e) {
      console.warn('[API Client] Movie backend offline, using local storage cache.', e.message);
    }
    return { data: getStoredBookings(), success: true, source: 'local' };
  },

  // Fetch booking by ID
  async getBookingById(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        signal: AbortSignal.timeout(3000)
      });
      if (response.ok) {
        const json = await response.json();
        return { data: json.data, success: true, source: 'mongodb' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, searching local cache.');
    }
    const list = getStoredBookings();
    const found = list.find((b) => b.id === id || b.customId === id);
    if (!found) throw new Error(`Ticket ${id} not found.`);
    return { data: found, success: true, source: 'local' };
  },

  // Create new ticket booking
  async createBooking(bookingData) {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        const current = getStoredBookings();
        saveBookings([json.data, ...current]);
        return { data: json.data, success: true, message: json.message || 'Ticket booked in MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, saving locally.', e.message);
    }

    // Local fallback
    const current = getStoredBookings();
    const count = Number(bookingData.ticketCount) || (bookingData.seatNumbers ? bookingData.seatNumbers.length : 1);
    const price = Number(bookingData.ticketPrice) || 16.50;
    const total = parseFloat((count * price).toFixed(2));

    const newBooking = {
      ...bookingData,
      ticketCount: count,
      ticketPrice: price,
      totalAmount: total,
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      status: bookingData.status || 'Confirmed',
      createdAt: new Date().toISOString()
    };
    saveBookings([newBooking, ...current]);
    return { data: newBooking, success: true, message: 'Ticket booked successfully!' };
  },

  // Update booking
  async updateBooking(id, updatedFields) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        const current = getStoredBookings();
        const updated = current.map((b) => (b.id === id || b.customId === id ? json.data : b));
        saveBookings(updated);
        return { data: json.data, success: true, message: json.message || 'Updated in MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, updating locally.', e.message);
    }

    // Local fallback
    const current = getStoredBookings();
    const idx = current.findIndex((b) => b.id === id || b.customId === id);
    if (idx === -1) throw new Error(`Ticket ${id} not found.`);

    const count = updatedFields.ticketCount !== undefined ? Number(updatedFields.ticketCount) : current[idx].ticketCount;
    const price = updatedFields.ticketPrice !== undefined ? Number(updatedFields.ticketPrice) : current[idx].ticketPrice;
    const total = parseFloat((count * price).toFixed(2));

    const updated = {
      ...current[idx],
      ...updatedFields,
      ticketCount: count,
      ticketPrice: price,
      totalAmount: total,
      updatedAt: new Date().toISOString()
    };
    current[idx] = updated;
    saveBookings(current);
    return { data: updated, success: true, message: 'Ticket updated successfully!' };
  },

  // Delete booking
  async deleteBooking(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const current = getStoredBookings();
        saveBookings(current.filter((b) => b.id !== id && b.customId !== id));
        return { success: true, message: 'Deleted from MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, deleting locally.', e.message);
    }

    // Local fallback
    const current = getStoredBookings();
    saveBookings(current.filter((b) => b.id !== id && b.customId !== id));
    return { success: true, message: 'Ticket cancelled successfully!' };
  },

  // Get Movies & Screens
  async getMovies() {
    return { data: MOVIES, success: true };
  },
  async getScreens() {
    return { data: SCREENS, success: true };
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
        saveBookings(json.data);
        return { data: json.data, success: true, message: 'Database reseeded with movies!' };
      }
    } catch (e) {
      console.warn('[API Client] Seed offline, resetting locally.');
    }
    saveBookings(INITIAL_BOOKINGS);
    return { data: INITIAL_BOOKINGS, success: true, message: 'Demo tickets restored.' };
  }
};

export default api;
