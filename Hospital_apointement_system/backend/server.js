require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const appointmentRoutes = require('./routes/appointment.routes');
const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security & Body Parsers
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP Request Logger
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// API Health Check & Documentation Guide
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'MediCare Hospital Appointment API',
    version: '1.0.0',
    documentation: {
      getAllAppointments: 'GET /api/appointments',
      getAppointmentStats: 'GET /api/appointments/stats',
      getAppointmentById: 'GET /api/appointments/:id',
      createAppointment: 'POST /api/appointments',
      updateAppointment: 'PUT /api/appointments/:id',
      updateStatus: 'PATCH /api/appointments/:id/status',
      deleteAppointment: 'DELETE /api/appointments/:id',
      seedDatabase: 'POST /api/appointments/seed'
    }
  });
});

// Mount Routes
app.use('/api/appointments', appointmentRoutes);

// 404 Not Found Handler
app.use(notFoundHandler);

// Centralized Error Handler
app.use(errorHandler);

// Start Server & Connect MongoDB
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`[Server] Hospital Appointment REST API running at http://localhost:${PORT}`);
      console.log(`[Postman] Base URL: http://localhost:${PORT}/api/appointments`);
    });
  });
}

module.exports = app;
