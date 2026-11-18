'use strict';

const express = require('express');
const rateLimit = require('express-rate-limit');
const {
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
} = require('../controllers/customerAuth.controller');
const { protectCustomer } = require('../middleware/customerAuth.middleware');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: { success: false, message: 'Too many authentication attempts. Try again shortly.' },
});

router.post('/auth/register', authLimiter, register);
router.post('/auth/login', authLimiter, login);
router.post('/auth/logout', logout);
router.post('/auth/forgot-password', authLimiter, forgotPassword);
router.post('/auth/reset-password', authLimiter, resetPassword);

router.get('/account/me', protectCustomer, getMe);
router.put('/account/profile', protectCustomer, updateProfile);
router.post('/account/addresses', protectCustomer, addAddress);
router.delete('/account/addresses/:addrId', protectCustomer, removeAddress);
router.post('/account/wishlist', protectCustomer, toggleAccountWishlist);
router.get('/account/history', protectCustomer, getAccountHistory);

module.exports = router;

