const express = require('express');
const router = express.Router();
const habitController = require('../controllers/habit.controller');

// Seed route
router.post('/seed', habitController.seedData);

// Stats route
router.get('/stats', habitController.getHabitStats);

// Main collection routes: GET (all / filter) & POST (create)
router
  .route('/')
  .get(habitController.getAllHabits)
  .post(habitController.createHabit);

// Single item routes: GET, PUT, DELETE
router
  .route('/:id')
  .get(habitController.getHabitById)
  .put(habitController.updateHabit)
  .delete(habitController.deleteHabit);

// Toggle completion for a specific date
router.post('/:id/toggle', habitController.toggleHabitDate);

// Quick status patch route
router.patch('/:id/status', habitController.updateHabitStatus);

module.exports = router;
