const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointment.controller');

// Seed route
router.post('/seed', appointmentController.seedData);

// Stats route
router.get('/stats', appointmentController.getAppointmentStats);

// Main collection routes: GET (all / filter) & POST (create)
router
  .route('/')
  .get(appointmentController.getAllAppointments)
  .post(appointmentController.createAppointment);

// Single item routes: GET, PUT, DELETE
router
  .route('/:id')
  .get(appointmentController.getAppointmentById)
  .put(appointmentController.updateAppointment)
  .delete(appointmentController.deleteAppointment);

// Quick status patch route
router.patch('/:id/status', appointmentController.updateAppointmentStatus);

module.exports = router;
