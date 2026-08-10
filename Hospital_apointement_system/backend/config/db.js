const mongoose = require('mongoose');

/**
 * Connects to MongoDB database using Mongoose.
 */
const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/hospital_appointment_db';
    const conn = await mongoose.connect(connStr);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host} / ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`[Database] Connection Error: ${error.message}`);
    console.warn('[Database] Ensure MongoDB server (mongod) is running locally or provide a valid MONGODB_URI in .env');
  }
};

module.exports = connectDB;
