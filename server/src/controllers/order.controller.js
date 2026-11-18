'use strict';

const crypto = require('crypto');
const Order = require('../models/Order.model');
const { ORDER_STATUSES } = require('../models/Order.model');
const { DELIVERY_METHODS, calculateServerQuote } = require('../config/commerceConfig');

const generateOrderNumber = () => {
  return `LD-ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
};

/**
 * POST /api/orders/quote
 * Computes authoritative cart totals directly from MongoDB prices & server rules.
 */
const getQuote = async (req, res, next) => {
  try {
    const { items, deliveryMethod = 'standard', discountCode = '' } = req.body;
    const quote = await calculateServerQuote({ items, deliveryMethod, discountCode });
    return res.status(200).json({
      success: true,
      data: quote,
      deliveryMethods: Object.values(DELIVERY_METHODS),
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    next(err);
  }
};

/**
 * POST /api/orders/checkout/initiate
 * Validates cart totals on the server, prevents duplicate orders via idempotencyKey,
 * and creates a live Razorpay order without storing raw payment card details.
 */
const initiateCheckout = async (req, res, next) => {
  try {
    const {
      items,
      deliveryMethod = 'standard',
      discountCode = '',
      contact,
      shippingAddress,
      idempotencyKey,
    } = req.body;

    if (!idempotencyKey || String(idempotencyKey).trim().length < 8) {
      return res.status(400).json({
        success: false,
        message: 'A valid checkout idempotency key is required to prevent duplicate orders.',
      });
    }

    if (!contact?.fullName || !contact?.email || !contact?.phone) {
      return res.status(400).json({
        success: false,
        message: 'Customer name, email, and phone number are required.',
      });
    }

    if (
      !shippingAddress?.line1 ||
      !shippingAddress?.city ||
      !shippingAddress?.state ||
      !shippingAddress?.postalCode
    ) {
      return res.status(400).json({
        success: false,
        message: 'Complete street address, city, state, and PIN code are required.',
      });
    }

    const key = String(idempotencyKey).trim();
    const existing = await Order.findOne({ idempotencyKey: key });
    if (existing) {
      if (existing.paymentStatus === 'paid') {
        return res.status(200).json({
          success: true,
          alreadyPaid: true,
          order: existing,
        });
      }
      if (existing.paymentOrderId && process.env.RAZORPAY_KEY_ID) {
        return res.status(200).json({
          success: true,
          order: existing,
          razorpay: {
            keyId: process.env.RAZORPAY_KEY_ID,
            orderId: existing.paymentOrderId,
            amount: Math.round(existing.totalAmount * 100),
            currency: 'INR',
          },
        });
      }
    }

    // Recompute authoritative totals directly from live catalog prices
    const quote = await calculateServerQuote({ items, deliveryMethod, discountCode });

    const rzpKeyId = process.env.RAZORPAY_KEY_ID;
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!rzpKeyId || !rzpKeySecret) {
      return res.status(503).json({
        success: false,
        code: 'PAYMENT_GATEWAY_NOT_CONFIGURED',
        message:
          'Payment provider credentials (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured on the server.',
        quote,
      });
    }

    const orderNumber = existing?.orderNumber || generateOrderNumber();
    const amountPaise = Math.round(quote.totalAmount * 100);
    const authHeader = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString('base64');

    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: orderNumber,
        notes: {
          customer_email: String(contact.email).trim().toLowerCase(),
        },
      }),
    });

    const rzpData = await rzpResponse.json();
    if (!rzpResponse.ok || !rzpData?.id) {
      return res.status(502).json({
        success: false,
        message: rzpData?.error?.description || 'Failed to initialize Razorpay payment order.',
      });
    }

    const orderPayload = {
      orderNumber,
      idempotencyKey: key,
      customer: req.customer?._id || null,
      contact: {
        fullName: String(contact.fullName).trim(),
        email: String(contact.email).trim().toLowerCase(),
        phone: String(contact.phone).trim(),
      },
      shippingAddress: {
        line1: String(shippingAddress.line1).trim(),
        line2: String(shippingAddress.line2 || '').trim(),
        city: String(shippingAddress.city).trim(),
        state: String(shippingAddress.state).trim(),
        postalCode: String(shippingAddress.postalCode).trim(),
      },
      deliveryMethod: quote.deliveryMethod,
      items: quote.items,
      subtotal: quote.subtotal,
      discountCode: quote.discountCode,
      discountAmount: quote.discountAmount,
      shippingFee: quote.shippingFee,
      totalAmount: quote.totalAmount,
      paymentProvider: 'razorpay',
      paymentOrderId: rzpData.id,
      paymentStatus: 'pending',
      status: 'Order placed',
      statusHistory: [
        { status: 'Order placed', note: 'Awaiting payment verification', timestamp: new Date() },
      ],
    };

    const order = existing
      ? await Order.findByIdAndUpdate(existing._id, orderPayload, { new: true })
      : await Order.create(orderPayload);

    return res.status(201).json({
      success: true,
      order,
      razorpay: {
        keyId: rzpKeyId,
        orderId: rzpData.id,
        amount: rzpData.amount,
        currency: rzpData.currency || 'INR',
      },
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    next(err);
  }
};

/**
 * POST /api/orders/checkout/verify
 * Verifies Razorpay HMAC-SHA256 signature cleanly on the server before marking an order paid.
 */
const verifyCheckout = async (req, res, next) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!rzpKeySecret) {
      return res.status(503).json({
        success: false,
        message: 'Payment verification secret is not configured on the server.',
      });
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Incomplete payment verification payload.' });
    }

    const order = orderId
      ? await Order.findById(orderId)
      : await Order.findOne({ paymentOrderId: razorpay_order_id });

    if (!order || order.paymentOrderId !== razorpay_order_id) {
      return res.status(404).json({ success: false, message: 'Matching checkout order not found.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', rzpKeySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuffer = Buffer.from(String(razorpay_signature), 'utf8');
    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const isValid =
      sigBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(sigBuffer, expectedBuffer);

    if (!isValid) {
      order.paymentStatus = 'failed';
      await order.save();
      return res.status(400).json({ success: false, message: 'Payment signature verification failed.' });
    }

    if (order.paymentStatus !== 'paid') {
      order.paymentStatus = 'paid';
      order.paymentId = razorpay_payment_id;
      order.paymentSignatureVerified = true;
      order.status = 'Order placed';
      order.statusHistory.push({
        status: 'Order placed',
        note: `Verified payment ${razorpay_payment_id}`,
        timestamp: new Date(),
      });
      await order.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Payment verified and order confirmed.',
      order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders/track?orderNumber=LD-ORD-XXXXXX&email=...
 */
const trackOrder = async (req, res, next) => {
  try {
    const orderNumber = String(req.query.orderNumber || '').trim().toUpperCase();
    const email = String(req.query.email || '').trim().toLowerCase();

    if (!orderNumber || !email) {
      return res.status(400).json({
        success: false,
        message: 'Order number and checkout email are required.',
      });
    }

    const order = await Order.findOne({ orderNumber, 'contact.email': email }).lean();
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'No matching order found for that order number and email.',
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
      steps: ORDER_STATUSES,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders (Admin overview)
 */
const listOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100);
    return res.status(200).json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/orders/:id/status (Admin update across the 5 tracking states)
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note = '' } = req.body;
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${ORDER_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    order.status = status;
    order.statusHistory.push({
      status,
      note: String(note || `Updated to ${status}`),
      timestamp: new Date(),
    });
    await order.save();

    return res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getQuote,
  initiateCheckout,
  verifyCheckout,
  trackOrder,
  listOrders,
  updateOrderStatus,
};

