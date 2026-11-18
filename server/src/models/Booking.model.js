'use strict';

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    referenceNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    serviceId: {
      type: String,
      required: [true, 'Service selection is required'],
      trim: true,
    },
    serviceName: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    durationMinutes: {
      type: Number,
      required: true,
    },
    occasion: {
      type: String,
      required: [true, 'Occasion is required'],
      trim: true,
      maxlength: 120,
    },
    date: {
      type: String,
      required: [true, 'Appointment date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format'],
    },
    timeSlot: {
      type: String,
      required: [true, 'Appointment time slot is required'],
      trim: true,
    },
    locationType: {
      type: String,
      enum: ['studio', 'on_location'],
      required: true,
      default: 'studio',
    },
    locationAddress: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    inspirationImagePath: {
      type: String,
      default: '',
    },
    customerName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 100,
    },
    customerPhone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: 30,
    },
    customerEmail: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    status: {
      type: String,
      enum: ['confirmed', 'rescheduled', 'cancelled', 'completed'],
      default: 'confirmed',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent double-booking active time slots at the database level
bookingSchema.index(
  { date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['confirmed', 'rescheduled'] } },
  }
);

module.exports = mongoose.model('Booking', bookingSchema);

