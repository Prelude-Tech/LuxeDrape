'use strict';

const mongoose = require('mongoose');

const ORDER_STATUSES = [
  'Order placed',
  'Processing',
  'Dispatched',
  'Out for delivery',
  'Delivered',
];

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    product_number: { type: String, default: '' },
    product_name: { type: String, required: true },
    fabric: { type: String, default: '' },
    image_path: { type: String, default: '' },
    selectedSize: { type: String, default: '' },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    idempotencyKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      default: null,
    },
    contact: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      phone: { type: String, required: true, trim: true },
    },
    shippingAddress: {
      line1: { type: String, required: true, trim: true },
      line2: { type: String, trim: true, default: '' },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, required: true, trim: true },
    },
    deliveryMethod: {
      type: String,
      enum: ['standard', 'express', 'studio_pickup'],
      default: 'standard',
    },
    items: {
      type: [orderItemSchema],
      required: true,
    },
    subtotal: { type: Number, required: true, min: 0 },
    discountCode: { type: String, default: '' },
    discountAmount: { type: Number, default: 0, min: 0 },
    shippingFee: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },

    // Legitimate gateway references ONLY (never raw card/CVV/PIN fields)
    paymentProvider: { type: String, default: 'razorpay' },
    paymentOrderId: { type: String, default: '' },
    paymentId: { type: String, default: '' },
    paymentSignatureVerified: { type: Boolean, default: false },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },

    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Order placed',
    },
    statusHistory: [
      {
        status: { type: String, enum: ORDER_STATUSES, required: true },
        note: { type: String, default: '' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;

