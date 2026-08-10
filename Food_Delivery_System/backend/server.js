const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const orderRoutes = require('./routes/order.routes');
const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    service: 'Food Delivery System API',
    timestamp: new Date().toISOString()
  });
});

// Mount Order Routes
app.use('/api/orders', orderRoutes);

// Error Handling Middlewares
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5006;
const server = app.listen(PORT, () => {
  console.log(`[Server] Food Delivery API running at http://localhost:${PORT}`);
  console.log(`[Postman] Base URL: http://localhost:${PORT}/api/orders`);
});

module.exports = { app, server };
