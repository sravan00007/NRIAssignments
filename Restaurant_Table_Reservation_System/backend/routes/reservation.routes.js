const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservation.controller');

// Seed route
router.post('/seed', reservationController.seedData);

// Stats route
router.get('/stats', reservationController.getReservationStats);

// Main collection routes: GET (all / filter) & POST (create)
router
  .route('/')
  .get(reservationController.getAllReservations)
  .post(reservationController.createReservation);

// Single item routes: GET, PUT, DELETE
router
  .route('/:id')
  .get(reservationController.getReservationById)
  .put(reservationController.updateReservation)
  .delete(reservationController.deleteReservation);

// Quick status patch route
router.patch('/:id/status', reservationController.updateReservationStatus);

module.exports = router;
