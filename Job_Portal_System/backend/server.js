require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const jobRoutes = require('./routes/job.routes');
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
    service: 'TalentPulse Job Portal API',
    version: '1.0.0',
    documentation: {
      getAllJobs: 'GET /api/jobs',
      getJobStats: 'GET /api/jobs/stats',
      getJobById: 'GET /api/jobs/:id',
      createJob: 'POST /api/jobs',
      updateJob: 'PUT /api/jobs/:id',
      updateStatus: 'PATCH /api/jobs/:id/status',
      deleteJob: 'DELETE /api/jobs/:id',
      seedDatabase: 'POST /api/jobs/seed'
    }
  });
});

// Mount Routes
app.use('/api/jobs', jobRoutes);

// 404 Handler
app.use(notFoundHandler);

// Centralized Error Handler
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5004;

if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`[Server] Job Portal API running at http://localhost:${PORT}`);
      console.log(`[Postman] Base URL: http://localhost:${PORT}/api/jobs`);
    });
  });
}

module.exports = app;
