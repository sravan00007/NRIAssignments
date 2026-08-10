const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  getOrderStats,
  getOrderById,
  createOrder,
  updateOrder,
  updateOrderStatus,
  deleteOrder,
  seedData
} = require('../controllers/order.controller');

// Seed & Stats routes (placed before /:id parameter)
router.post('/seed', seedData);
router.get('/stats', getOrderStats);

// Main resource routes
router.route('/')
  .get(getAllOrders)
  .post(createOrder);

router.route('/:id')
  .get(getOrderById)
  .put(updateOrder)
  .delete(deleteOrder);

router.patch('/:id/status', updateOrderStatus);

module.exports = router;
