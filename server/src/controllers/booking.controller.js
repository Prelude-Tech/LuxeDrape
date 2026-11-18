'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const Booking = require('../models/Booking.model');
const { DRAPING_SERVICES, TIME_SLOTS, POLICIES } = require('../config/drapingServices');
const { getUploadsDir } = require('../utils/uploadsPath');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const removeTempUpload = (file) => {
  if (!file?.filename) return;
  const fullPath = path.join(getUploadsDir(), path.basename(file.filename));
  fs.unlink(fullPath, () => {});
};

/**
 * Compute current date and minutes-of-day in IST (+05:30) for reliable same-day slot checks.
 */
const getIstNow = () => {
  const nowUtc = Date.now();
  const ist = new Date(nowUtc + 330 * 60 * 1000);
  const year = ist.getUTCFullYear();
  const month = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const day = String(ist.getUTCDate()).padStart(2, '0');
  const todayStr = `${year}-${month}-${day}`;
  const minutesOfDay = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  return { todayStr, minutesOfDay };
};

const parseSlotMinutes = (slot) => {
  const match = /^(\d{2}):(\d{2})\s+(AM|PM)$/i.exec(slot.trim());
  if (!match) return -1;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const meridiem = match[3].toUpperCase();
  if (meridiem === 'PM' && hours !== 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
};

const computeOpenSlotsForDate = async (dateStr, excludeReferenceNumber = null) => {
  if (!DATE_RE.test(dateStr)) {
    return { valid: false, reason: 'Invalid date format.', availableSlots: [] };
  }

  const { todayStr, minutesOfDay } = getIstNow();
  if (dateStr < todayStr) {
    return { valid: true, reason: 'Past date selected.', availableSlots: [] };
  }

  const query = {
    date: dateStr,
    status: { $in: ['confirmed', 'rescheduled'] },
  };
  if (excludeReferenceNumber) {
    query.referenceNumber = { $ne: excludeReferenceNumber.toUpperCase() };
  }

  const bookedDocs = await Booking.find(query).select('timeSlot').lean();
  const bookedSet = new Set(bookedDocs.map((b) => b.timeSlot));

  const availableSlots = TIME_SLOTS.filter((slot) => {
    if (bookedSet.has(slot)) return false;
    if (dateStr === todayStr) {
      const slotMins = parseSlotMinutes(slot);
      // Require at least 60 minutes advance buffer for same-day bookings
      return slotMins > minutesOfDay + 60;
    }
    return true;
  });

  return { valid: true, availableSlots };
};

const generateReferenceNumber = () => {
  const randomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `LD-DRP-${randomCode}`;
};

/**
 * GET /api/bookings/services
 */
const getServices = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: DRAPING_SERVICES,
    policies: POLICIES,
  });
};

/**
 * GET /api/bookings/availability?date=YYYY-MM-DD
 * Strictly returns only open slots; unavailable slots are omitted.
 */
const getAvailability = async (req, res, next) => {
  try {
    const { date, excludeRef } = req.query;
    if (!date || !DATE_RE.test(String(date))) {
      return res.status(400).json({
        success: false,
        message: 'A valid date (YYYY-MM-DD) is required.',
      });
    }

    const result = await computeOpenSlotsForDate(String(date), excludeRef ? String(excludeRef) : null);
    return res.status(200).json({
      success: true,
      date: String(date),
      availableSlots: result.availableSlots,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/bookings
 * Public. Creates and confirms an appointment only if slot is free and validation succeeds.
 */
const createBooking = async (req, res, next) => {
  try {
    const {
      serviceId,
      occasion,
      date,
      timeSlot,
      locationType = 'studio',
      locationAddress = '',
      customerName,
      customerPhone,
      customerEmail,
      notes = '',
    } = req.body;

    const service = DRAPING_SERVICES.find((s) => s.id === String(serviceId || '').trim());
    if (!service) {
      removeTempUpload(req.file);
      return res.status(400).json({ success: false, message: 'Selected draping service is invalid.' });
    }

    if (!occasion || !date || !timeSlot || !customerName || !customerPhone || !customerEmail) {
      removeTempUpload(req.file);
      return res.status(400).json({
        success: false,
        message: 'Please complete all required appointment and contact fields.',
      });
    }

    if (!TIME_SLOTS.includes(timeSlot)) {
      removeTempUpload(req.file);
      return res.status(400).json({ success: false, message: 'Invalid appointment time slot.' });
    }

    if (locationType === 'on_location' && !String(locationAddress).trim()) {
      removeTempUpload(req.file);
      return res.status(400).json({
        success: false,
        message: 'Venue or home address is required for on-location draping.',
      });
    }

    const slotCheck = await computeOpenSlotsForDate(String(date));
    if (!slotCheck.valid || !slotCheck.availableSlots.includes(timeSlot)) {
      removeTempUpload(req.file);
      return res.status(409).json({
        success: false,
        message: 'That appointment time is no longer available. Please choose another open slot.',
      });
    }

    const referenceNumber = generateReferenceNumber();
    const booking = await Booking.create({
      referenceNumber,
      serviceId: service.id,
      serviceName: service.name,
      price: service.price,
      durationMinutes: service.durationMinutes,
      occasion: String(occasion).trim(),
      date: String(date).trim(),
      timeSlot: String(timeSlot).trim(),
      locationType: locationType === 'on_location' ? 'on_location' : 'studio',
      locationAddress:
        locationType === 'on_location'
          ? String(locationAddress).trim()
          : POLICIES.studioAddress,
      inspirationImagePath: req.file ? `/uploads/${req.file.filename}` : '',
      customerName: String(customerName).trim(),
      customerPhone: String(customerPhone).trim(),
      customerEmail: String(customerEmail).trim(),
      notes: String(notes || '').trim(),
      status: 'confirmed',
    });

    return res.status(201).json({
      success: true,
      message: 'Appointment confirmed.',
      data: booking,
      policies: POLICIES,
    });
  } catch (err) {
    removeTempUpload(req.file);
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'That appointment slot was just reserved. Please select another time.',
      });
    }
    next(err);
  }
};

/**
 * GET /api/bookings/lookup?ref=LD-DRP-XXXXXX&phone=...
 */
const lookupBooking = async (req, res, next) => {
  try {
    const ref = String(req.query.ref || '').trim().toUpperCase();
    const phone = String(req.query.phone || '').replace(/\D/g, '');

    if (!ref || phone.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Enter both your booking reference number and phone number.',
      });
    }

    const booking = await Booking.findOne({ referenceNumber: ref });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'No booking found with that reference number.' });
    }

    const storedDigits = booking.customerPhone.replace(/\D/g, '');
    if (storedDigits.slice(-6) !== phone.slice(-6)) {
      return res.status(403).json({
        success: false,
        message: 'Phone number does not match this booking reference.',
      });
    }

    return res.status(200).json({
      success: true,
      data: booking,
      policies: POLICIES,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/bookings/:referenceNumber/reschedule
 */
const rescheduleBooking = async (req, res, next) => {
  try {
    const ref = String(req.params.referenceNumber || '').trim().toUpperCase();
    const { phone, date, timeSlot } = req.body;
    const phoneDigits = String(phone || '').replace(/\D/g, '');

    const booking = await Booking.findOne({ referenceNumber: ref });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }
    if (booking.customerPhone.replace(/\D/g, '').slice(-6) !== phoneDigits.slice(-6)) {
      return res.status(403).json({ success: false, message: 'Verification failed.' });
    }
    if (booking.status === 'cancelled' || booking.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: `Cannot reschedule an appointment that is ${booking.status}.`,
      });
    }

    const check = await computeOpenSlotsForDate(String(date || ''), ref);
    if (!check.valid || !check.availableSlots.includes(timeSlot)) {
      return res.status(409).json({
        success: false,
        message: 'Requested new slot is unavailable.',
      });
    }

    booking.date = String(date);
    booking.timeSlot = String(timeSlot);
    booking.status = 'rescheduled';
    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Appointment rescheduled.',
      data: booking,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'Requested slot was just booked.' });
    }
    next(err);
  }
};

/**
 * PATCH /api/bookings/:referenceNumber/cancel
 */
const cancelBooking = async (req, res, next) => {
  try {
    const ref = String(req.params.referenceNumber || '').trim().toUpperCase();
    const phoneDigits = String(req.body.phone || '').replace(/\D/g, '');

    const booking = await Booking.findOne({ referenceNumber: ref });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }
    if (booking.customerPhone.replace(/\D/g, '').slice(-6) !== phoneDigits.slice(-6)) {
      return res.status(403).json({ success: false, message: 'Verification failed.' });
    }
    if (booking.status === 'cancelled') {
      return res.status(200).json({ success: true, message: 'Booking already cancelled.', data: booking });
    }

    booking.status = 'cancelled';
    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled cleanly and time slot released.',
      data: booking,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/bookings (Admin only)
 */
const listBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find().sort({ date: 1, createdAt: -1 }).limit(100);
    return res.status(200).json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getServices,
  getAvailability,
  createBooking,
  lookupBooking,
  rescheduleBooking,
  cancelBooking,
  listBookings,
};

