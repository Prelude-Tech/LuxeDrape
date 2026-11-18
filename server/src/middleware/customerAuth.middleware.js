'use strict';

const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer.model');

const extractCustomerToken = (req) => {
  if (req.cookies && req.cookies.customer_token) {
    return req.cookies.customer_token;
  }
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return req.headers.authorization.split(' ')[1];
  }
  return null;
};

const protectCustomer = async (req, res, next) => {
  try {
    const token = extractCustomerToken(req);
    if (!token) {
      return res.status(401).json({ success: false, message: 'Please sign in to your LuxeDrape account.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' });
    }

    if (decoded.type !== 'customer') {
      return res.status(401).json({ success: false, message: 'Invalid customer session.' });
    }

    const customer = await Customer.findById(decoded.id).select('-password');
    if (!customer) {
      return res.status(401).json({ success: false, message: 'Account not found.' });
    }

    req.customer = customer;
    next();
  } catch (err) {
    next(err);
  }
};

const attachOptionalCustomer = async (req, res, next) => {
  try {
    const token = extractCustomerToken(req);
    if (!token) return next();

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.type === 'customer') {
      const customer = await Customer.findById(decoded.id).select('-password');
      if (customer) req.customer = customer;
    }
  } catch {
    // Non-blocking optional attachment
  }
  next();
};

module.exports = { protectCustomer, attachOptionalCustomer };

