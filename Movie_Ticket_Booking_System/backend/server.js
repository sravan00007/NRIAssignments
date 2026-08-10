require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const bookingRoutes = require('./routes/booking.routes');
const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security & Parsing
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// API Health Check & Info
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'CinePass Movie Ticket Booking API',
    version: '1.0.0',
    documentation: {
      getAllBookings: 'GET /api/bookings',
      getBookingStats: 'GET /api/bookings/stats',
      getBookingById: 'GET /api/bookings/:id',
      createBooking: 'POST /api/bookings',
      updateBooking: 'PUT /api/bookings/:id',
      updateStatus: 'PATCH /api/bookings/:id/status',
      deleteBooking: 'DELETE /api/bookings/:id',
      seedDatabase: 'POST /api/bookings/seed'
    }
  });
});

// Mount Routes
app.use('/api/bookings', bookingRoutes);

// 404 Handler
app.use(notFoundHandler);

// Global Error Handler
app.use(errorHandler);

// Start Server & Connect MongoDB
const PORT = process.env.PORT || 5003;

if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`[Server] Movie Ticket Booking API running at http://localhost:${PORT}`);
      console.log(`[Postman] Base URL: http://localhost:${PORT}/api/bookings`);
    });
  });
}

module.exports = app;
