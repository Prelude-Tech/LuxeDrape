'use strict';

const fs = require('fs');
const path = require('path');

require('dotenv').config();
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');
const errorHandler = require('./utils/errorHandler');
const { ensureUploadsDir } = require('./utils/uploadsPath');
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const adminRoutes = require('./routes/admin.routes');
const bookingRoutes = require('./routes/booking.routes');
const customerRoutes = require('./routes/customer.routes');
const orderRoutes = require('./routes/order.routes');
const tryonRoutes = require('./routes/tryon.routes');

const app = express();
app.set('trust proxy', 1);

// ─── Ensure uploads directory exists ─────────────────────────────────────────
const uploadsDir = ensureUploadsDir();

// ─── Security Middleware ──────────────────────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow images to be served cross-origin
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://checkout.razorpay.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: [
          "'self'",
          'https://api.razorpay.com',
          'https://lumberjack.razorpay.com',
          'https://checkout.razorpay.com',
        ],
        frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com'],
      },
    },
  })
);

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim()).filter(Boolean)
  : null;

app.use(
  cors({
    origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true, // allow cookies
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// ─── Static Files (uploaded images) ──────────────────────────────────────────
app.use('/uploads', express.static(uploadsDir));

// ─── Database Connection Middleware (Serverless-safe) ────────────────────────
const ensureDbMiddleware = async (req, res, next) => {
  if (req.method === 'GET' && req.originalUrl.startsWith('/api/bookings/services')) {
    return next();
  }
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
};

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', ensureDbMiddleware, authRoutes);
app.use('/api/products', ensureDbMiddleware, productRoutes);
app.use('/api/admin', ensureDbMiddleware, adminRoutes);
app.use('/api/bookings', ensureDbMiddleware, bookingRoutes);
app.use('/api/customer', ensureDbMiddleware, customerRoutes);
app.use('/api/orders', ensureDbMiddleware, orderRoutes);
app.use('/api/tryon', tryonRoutes);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Luxe Drape API is running.',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ─── Frontend Static Bundle (Hostinger / Self-hosted) ───────────────────────
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (process.env.VERCEL !== '1' && fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start Server (Local / Traditional Host) ─────────────────────────────────
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (process.env.NODE_ENV === 'production') {
    try {
      await connectDB();
    } catch (err) {
      console.warn('[db] Initial connection deferred:', err.message);
    }
  } else {
    await connectDB();
  }
  app.listen(PORT, () => {
    console.log(`\n🚀  Luxe Drape API running on port ${PORT}`);
    console.log(`🌍  Environment: ${process.env.NODE_ENV}`);
    console.log(`🔗  Health: http://localhost:${PORT}/api/health\n`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;

