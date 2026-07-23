require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const studentRoutes = require('./routes/student.routes');
const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security & Parsing Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check / API Info Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Student Registration API is running',
    version: '1.0.0',
    endpoints: {
      registerStudent: 'POST /api/students',
      getAllStudents: 'GET /api/students',
      getStudentById: 'GET /api/students/:id',
      updateStudent: 'PUT /api/students/:id',
      deleteStudent: 'DELETE /api/students/:id'
    }
  });
});

// API Routes
app.use('/api/students', studentRoutes);

// Catch 404 Route Not Found
app.use(notFoundHandler);

// Centralized Global Error Handler
app.use(errorHandler);

// Start Server & Connect DB if not imported in test environment
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`[Server] Student Registration API listening on http://localhost:${PORT}`);
    });
  });
}

module.exports = app;
