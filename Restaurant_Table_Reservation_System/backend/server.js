require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const reservationRoutes = require('./routes/reservation.routes');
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
    service: 'Gourmet Bistro Restaurant Table Reservation API',
    version: '1.0.0',
    documentation: {
      getAllReservations: 'GET /api/reservations',
      getReservationStats: 'GET /api/reservations/stats',
      getReservationById: 'GET /api/reservations/:id',
      createReservation: 'POST /api/reservations',
      updateReservation: 'PUT /api/reservations/:id',
      updateStatus: 'PATCH /api/reservations/:id/status',
      deleteReservation: 'DELETE /api/reservations/:id',
      seedDatabase: 'POST /api/reservations/seed'
    }
  });
});

// Mount Routes
app.use('/api/reservations', reservationRoutes);

// 404 Handler
app.use(notFoundHandler);

// Global Error Handler
app.use(errorHandler);

// Start Server & Connect Database
const PORT = process.env.PORT || 5002;

if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`[Server] Restaurant Table Reservation API running at http://localhost:${PORT}`);
      console.log(`[Postman] Base URL: http://localhost:${PORT}/api/reservations`);
    });
  });
}

module.exports = app;
