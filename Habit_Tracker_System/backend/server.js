require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const habitRoutes = require('./routes/habit.routes');
const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security & Parsing
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check & Documentation
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'HabitPulse Habit Tracker API',
    version: '1.0.0',
    documentation: {
      getAllHabits: 'GET /api/habits',
      getHabitStats: 'GET /api/habits/stats',
      getHabitById: 'GET /api/habits/:id',
      createHabit: 'POST /api/habits',
      updateHabit: 'PUT /api/habits/:id',
      toggleDate: 'POST /api/habits/:id/toggle',
      updateStatus: 'PATCH /api/habits/:id/status',
      deleteHabit: 'DELETE /api/habits/:id',
      seedDatabase: 'POST /api/habits/seed'
    }
  });
});

// Mount Routes
app.use('/api/habits', habitRoutes);

// 404 Handler
app.use(notFoundHandler);

// Centralized Error Handler
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5005;

if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`[Server] Habit Tracker API running at http://localhost:${PORT}`);
      console.log(`[Postman] Base URL: http://localhost:${PORT}/api/habits`);
    });
  });
}

module.exports = app;
