const mongoose = require('mongoose');

/**
 * Connects to MongoDB database using Mongoose.
 */
const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_db';
    const conn = await mongoose.connect(connStr);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[Database] Connection Error: ${error.message}`);
    // Do not exit process if running tests or if in-memory fallback is desired
    if (process.env.NODE_ENV !== 'test') {
      console.warn('[Database] Continuing without active database connection (or using mock/memory)');
    }
  }
};

module.exports = connectDB;
