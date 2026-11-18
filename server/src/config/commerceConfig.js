'use strict';

const Product = require('../models/Product.model');

const DELIVERY_METHODS = {
  standard: {
    id: 'standard',
    label: 'Standard Insured Courier (3–5 days)',
    fee: 199,
    freeThreshold: 5000,
  },
  express: {
    id: 'express',
    label: 'Express Priority Air (1–2 days)',
    fee: 399,
    freeThreshold: null,
  },
  studio_pickup: {
    id: 'studio_pickup',
    label: 'Complimentary Atelier Pickup (Chennai Studio)',
    fee: 0,
    freeThreshold: 0,
  },
};

const PROMO_CODES = {
  DRAPE10: {
    code: 'DRAPE10',
    type: 'percent',
    value: 10,
    maxDiscount: 2500,
    minSubtotal: 3000,
    description: '10% off (up to ₹2,500) on orders of ₹3,000 or more',
  },
  ATELIER500: {
    code: 'ATELIER500',
    type: 'flat',
    value: 500,
    maxDiscount: 500,
    minSubtotal: 5000,
    description: '₹500 off on orders of ₹5,000 or more',
  },
};

/**
 * Computes authoritative order totals strictly from live MongoDB Product documents.
 * Never trusts prices or totals sent from the client.
 */
async function calculateServerQuote({ items = [], deliveryMethod = 'standard', discountCode = '' }) {
  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error('Your cart is empty.');
    err.statusCode = 400;
    throw err;
  }

  const productIds = [...new Set(items.map((i) => String(i.productId || i._id || '')).filter(Boolean))];
  if (productIds.length === 0) {
    const err = new Error('Invalid product identifiers in cart.');
    err.statusCode = 400;
    throw err;
  }

  const dbProducts = await Product.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));

  const verifiedItems = [];
  let subtotal = 0;

  for (const rawItem of items) {
    const pid = String(rawItem.productId || rawItem._id || '');
    const dbProduct = productMap.get(pid);
    if (!dbProduct) {
      const err = new Error(`One or more selected products could not be found in the archive.`);
      err.statusCode = 404;
      throw err;
    }
    if (dbProduct.is_active === false) {
      const err = new Error(`"${dbProduct.product_name}" is currently unavailable.`);
      err.statusCode = 409;
      throw err;
    }

    const quantity = Math.max(1, Math.min(20, parseInt(rawItem.quantity, 10) || 1));
    const unitPrice = Number(dbProduct.price);
    const lineTotal = unitPrice * quantity;
    subtotal += lineTotal;

    verifiedItems.push({
      product: dbProduct._id,
      product_number: dbProduct.product_number || '',
      product_name: dbProduct.product_name,
      fabric: dbProduct.fabric || '',
      image_path: dbProduct.image_path || '',
      selectedSize: String(rawItem.selectedSize || '').trim(),
      unitPrice,
      quantity,
      lineTotal,
    });
  }

  const method = DELIVERY_METHODS[deliveryMethod] || DELIVERY_METHODS.standard;
  const shippingFee =
    method.freeThreshold !== null && subtotal >= method.freeThreshold ? 0 : method.fee;

  let appliedDiscountCode = '';
  let discountAmount = 0;
  let discountMessage = '';

  const normalizedCode = String(discountCode || '').trim().toUpperCase();
  if (normalizedCode) {
    const promo = PROMO_CODES[normalizedCode];
    if (!promo) {
      discountMessage = `Code "${normalizedCode}" is not recognized.`;
    } else if (subtotal < promo.minSubtotal) {
      discountMessage = `Code ${promo.code} applies on subtotals of ₹${promo.minSubtotal.toLocaleString('en-IN')}+.`;
    } else {
      appliedDiscountCode = promo.code;
      const rawDisc =
        promo.type === 'percent' ? Math.round((subtotal * promo.value) / 100) : promo.value;
      discountAmount = Math.min(promo.maxDiscount, rawDisc, subtotal);
      discountMessage = `${promo.code} applied: -₹${discountAmount.toLocaleString('en-IN')}`;
    }
  }

  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  return {
    items: verifiedItems,
    subtotal,
    deliveryMethod: method.id,
    deliveryLabel: method.label,
    shippingFee,
    discountCode: appliedDiscountCode,
    discountAmount,
    discountMessage,
    totalAmount,
  };
}

module.exports = {
  DELIVERY_METHODS,
  PROMO_CODES,
  calculateServerQuote,
};

