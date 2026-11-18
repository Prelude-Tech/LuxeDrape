'use strict';

const express = require('express');
const {
  getQuote,
  initiateCheckout,
  verifyCheckout,
  trackOrder,
  listOrders,
  updateOrderStatus,
} = require('../controllers/order.controller');
const { attachOptionalCustomer } = require('../middleware/customerAuth.middleware');
const { protect, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/quote', getQuote);
router.post('/checkout/initiate', attachOptionalCustomer, initiateCheckout);
router.post('/checkout/verify', verifyCheckout);
router.get('/track', trackOrder);

// Admin order fulfillment tracking management
router.get('/', protect, requireRole('master_admin', 'secondary_admin'), listOrders);
router.patch('/:id/status', protect, requireRole('master_admin'), updateOrderStatus);

module.exports = router;

