const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');

// Seed route
router.post('/seed', bookingController.seedData);

// Stats route
router.get('/stats', bookingController.getBookingStats);

// Main collection routes: GET (all / filter) & POST (create)
router
  .route('/')
  .get(bookingController.getAllBookings)
  .post(bookingController.createBooking);

// Single item routes: GET, PUT, DELETE
router
  .route('/:id')
  .get(bookingController.getBookingById)
  .put(bookingController.updateBooking)
  .delete(bookingController.deleteBooking);

// Quick status patch route
router.patch('/:id/status', bookingController.updateBookingStatus);

module.exports = router;
