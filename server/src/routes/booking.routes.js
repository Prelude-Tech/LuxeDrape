'use strict';

const express = require('express');
const {
  getServices,
  getAvailability,
  createBooking,
  lookupBooking,
  rescheduleBooking,
  cancelBooking,
  listBookings,
} = require('../controllers/booking.controller');
const { protect, requireRole } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');

const router = express.Router();

// Public discovery & live slot checks
router.get('/services', getServices);
router.get('/availability', getAvailability);
router.get('/lookup', lookupBooking);

// Public appointment creation (optional inspiration image upload via Multer)
router.post('/', upload.single('inspirationImage'), createBooking);

// Customer self-service appointment management (verified via ref + phone)
router.patch('/:referenceNumber/reschedule', rescheduleBooking);
router.patch('/:referenceNumber/cancel', cancelBooking);

// Admin overview
router.get('/', protect, requireRole('master_admin', 'secondary_admin'), listBookings);

module.exports = router;

