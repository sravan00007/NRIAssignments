const express = require('express');
const router = express.Router();
const jobController = require('../controllers/job.controller');

// Seed route
router.post('/seed', jobController.seedData);

// Stats route
router.get('/stats', jobController.getJobStats);

// Main collection routes: GET (all / filter) & POST (create)
router
  .route('/')
  .get(jobController.getAllJobs)
  .post(jobController.createJob);

// Single item routes: GET, PUT, DELETE
router
  .route('/:id')
  .get(jobController.getJobById)
  .put(jobController.updateJob)
  .delete(jobController.deleteJob);

// Quick status patch route
router.patch('/:id/status', jobController.updateJobStatus);

module.exports = router;
