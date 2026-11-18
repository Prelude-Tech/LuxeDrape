'use strict';

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer.model');
const Order = require('../models/Order.model');
const Booking = require('../models/Booking.model');

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const setCustomerCookie = (res, customerId) => {
  const token = jwt.sign({ id: customerId, type: 'customer' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  res.cookie('customer_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE_MS,
  });
};

const serializeCustomer = (doc) => ({
  id: doc._id,
  fullName: doc.fullName,
  email: doc.email,
  phone: doc.phone,
  addresses: doc.addresses || [],
  wishlist: doc.wishlist || [],
  createdAt: doc.createdAt,
});

/**
 * POST /api/customer/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { fullName, email, phone = '', password } = req.body;
    if (!fullName || !email || !password || String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Full name, valid email, and a password of at least 8 characters are required.',
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await Customer.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please sign in.',
      });
    }

    const customer = await Customer.create({
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      phone: String(phone || '').trim(),
      password: String(password),
    });

    setCustomerCookie(res, customer._id);
    return res.status(201).json({
      success: true,
      message: 'Welcome to LuxeDrape.',
      customer: serializeCustomer(customer),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/customer/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const customer = await Customer.findOne({ email: String(email).toLowerCase().trim() })
      .select('+password')
      .populate('wishlist');

    if (!customer || !(await customer.comparePassword(String(password)))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    setCustomerCookie(res, customer._id);
    return res.status(200).json({
      success: true,
      customer: serializeCustomer(customer),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/customer/auth/logout
 */
const logout = (req, res) => {
  res.clearCookie('customer_token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  return res.status(200).json({ success: true, message: 'Signed out successfully.' });
};

/**
 * POST /api/customer/auth/forgot-password
 */
const forgotPassword = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please enter your account email.' });
    }

    const customer = await Customer.findOne({ email });
    if (!customer) {
      return res.status(200).json({
        success: true,
        message: 'If an account matches this email, a recovery code has been prepared.',
      });
    }

    const rawCode = String(Math.floor(100000 + Math.random() * 900000));
    customer.resetTokenHash = crypto.createHash('sha256').update(rawCode).digest('hex');
    customer.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
    await customer.save();

    return res.status(200).json({
      success: true,
      message: 'A 15-minute password recovery code has been generated.',
      ...(process.env.NODE_ENV !== 'production' ? { devRecoveryCode: rawCode } : {}),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/customer/auth/reset-password
 */
const resetPassword = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const code = String(req.body.code || '').trim();
    const newPassword = String(req.body.newPassword || '');

    if (!email || !code || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Valid email, 6-digit recovery code, and 8+ character new password are required.',
      });
    }

    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const customer = await Customer.findOne({
      email,
      resetTokenHash: codeHash,
      resetTokenExpires: { $gt: new Date() },
    }).select('+resetTokenHash +resetTokenExpires');

    if (!customer) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password recovery code.',
      });
    }

    customer.password = newPassword;
    customer.resetTokenHash = undefined;
    customer.resetTokenExpires = undefined;
    await customer.save();

    setCustomerCookie(res, customer._id);
    return res.status(200).json({
      success: true,
      message: 'Password updated cleanly.',
      customer: serializeCustomer(customer),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/customer/account/me
 */
const getMe = async (req, res, next) => {
  try {
    const populated = await Customer.findById(req.customer._id).populate('wishlist');
    return res.status(200).json({
      success: true,
      customer: serializeCustomer(populated),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/customer/account/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { fullName, phone } = req.body;
    if (fullName !== undefined) req.customer.fullName = String(fullName).trim();
    if (phone !== undefined) req.customer.phone = String(phone).trim();
    await req.customer.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated.',
      customer: serializeCustomer(req.customer),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/customer/account/addresses
 */
const addAddress = async (req, res, next) => {
  try {
    const { label = 'Home', recipientName, phone, line1, line2 = '', city, state, postalCode } = req.body;
    if (!recipientName || !phone || !line1 || !city || !state || !postalCode) {
      return res.status(400).json({
        success: false,
        message: 'Recipient name, phone, street address, city, state, and PIN code are required.',
      });
    }

    req.customer.addresses.push({ label, recipientName, phone, line1, line2, city, state, postalCode });
    await req.customer.save();

    return res.status(201).json({
      success: true,
      addresses: req.customer.addresses,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/customer/account/addresses/:addrId
 */
const removeAddress = async (req, res, next) => {
  try {
    req.customer.addresses = req.customer.addresses.filter(
      (addr) => String(addr._id) !== String(req.params.addrId)
    );
    await req.customer.save();
    return res.status(200).json({
      success: true,
      addresses: req.customer.addresses,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/customer/account/wishlist
 */
const toggleAccountWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: 'productId is required.' });
    }
    const exists = req.customer.wishlist.some((id) => String(id) === String(productId));
    if (exists) {
      req.customer.wishlist = req.customer.wishlist.filter((id) => String(id) !== String(productId));
    } else {
      req.customer.wishlist.push(productId);
    }
    await req.customer.save();
    const populated = await Customer.findById(req.customer._id).populate('wishlist');
    return res.status(200).json({ success: true, wishlist: populated.wishlist });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/customer/account/history
 */
const getAccountHistory = async (req, res, next) => {
  try {
    const email = req.customer.email;
    const phoneDigits = String(req.customer.phone || '').replace(/\D/g, '').slice(-10);

    const bookingFilters = [{ customerEmail: email }];
    if (phoneDigits.length >= 8) {
      bookingFilters.push({ customerPhone: { $regex: `${phoneDigits}$` } });
    }

    const [orders, bookings] = await Promise.all([
      Order.find({
        $or: [{ customer: req.customer._id }, { 'contact.email': email }],
      })
        .sort({ createdAt: -1 })
        .limit(50),
      Booking.find({ $or: bookingFilters }).sort({ date: -1, createdAt: -1 }).limit(50),
    ]);

    return res.status(200).json({
      success: true,
      orders,
      bookings,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile,
  addAddress,
  removeAddress,
  toggleAccountWishlist,
  getAccountHistory,
};

