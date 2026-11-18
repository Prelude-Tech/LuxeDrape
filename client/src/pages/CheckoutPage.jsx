import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SeoHead from '../components/seo/SeoHead';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { SilkButton, SilkInput, WovenBadge } from '../components/ui/LuxeUI';
import api from '../lib/api';
import { useAtelier } from '../store/atelierStore';
import { useCustomer } from '../store/customerStore';

const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function makeIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `ld-${crypto.randomUUID()}`;
  }
  return `ld-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function CheckoutPage() {
  const {
    bag,
    discountCode,
    setDiscountCode,
    deliveryMethod,
    setDeliveryMethod,
    clearBag,
  } = useAtelier();
  const { customer } = useCustomer();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const [promoInput, setPromoInput] = useState(discountCode || '');
  const [quote, setQuote] = useState(null);
  const [deliveryMethods, setDeliveryMethods] = useState([]);
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState('');

  const [idempotencyKey, setIdempotencyKey] = useState(makeIdempotencyKey);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Auto-fill signed-in customer info cleanly
  useEffect(() => {
    if (!customer) return;
    setFullName((prev) => prev || customer.fullName || '');
    setEmail((prev) => prev || customer.email || '');
    setPhone((prev) => prev || customer.phone || '');
    if (customer.addresses?.length > 0 && !line1) {
      const def = customer.addresses[0];
      setLine1(def.line1 || '');
      setLine2(def.line2 || '');
      setCity(def.city || '');
      setStateName(def.state || '');
      setPostalCode(def.postalCode || '');
    }
  }, [customer, line1]);

  // Regenerate idempotency key if bag items change so a modified cart creates a fresh order cleanly
  const bagSignature = useMemo(
    () =>
      bag
        .map((i) => `${i._id}:${i.quantity}:${i.selectedSize || ''}`)
        .join('|'),
    [bag]
  );

  useEffect(() => {
    setIdempotencyKey(makeIdempotencyKey());
  }, [bagSignature, discountCode, deliveryMethod]);

  // Fetch authoritative server quote whenever cart / delivery / discount updates
  useEffect(() => {
    if (bag.length === 0) {
      setQuote(null);
      return undefined;
    }
    let active = true;
    setQuoting(true);
    setQuoteError('');
    api
      .post('/orders/quote', {
        items: bag.map((i) => ({
          productId: i._id,
          quantity: i.quantity,
          selectedSize: i.selectedSize || '',
        })),
        deliveryMethod,
        discountCode,
      })
      .then((res) => {
        if (!active) return;
        setQuote(res.data?.data || null);
        if (res.data?.deliveryMethods) {
          setDeliveryMethods(res.data.deliveryMethods);
        }
      })
      .catch((err) => {
        if (active) {
          setQuoteError(
            err.response?.data?.message || 'Could not calculate verified order total from server.'
          );
        }
      })
      .finally(() => {
        if (active) setQuoting(false);
      });

    return () => {
      active = false;
    };
  }, [bag, deliveryMethod, discountCode]);

  const applySavedAddress = (addr) => {
    setLine1(addr.line1 || '');
    setLine2(addr.line2 || '');
    setCity(addr.city || '');
    setStateName(addr.state || '');
    setPostalCode(addr.postalCode || '');
    if (addr.recipientName) setFullName(addr.recipientName);
    if (addr.phone) setPhone(addr.phone);
    toast.success(`Selected ${addr.label} address`);
  };

  const handleCheckout = async (event) => {
    event.preventDefault();
    if (!quote) {
      toast.error('Order totals could not be verified with the server.');
      return;
    }

    setSubmitting(true);
    setCheckoutError('');

    try {
      const initRes = await api.post('/orders/checkout/initiate', {
        items: bag.map((i) => ({
          productId: i._id,
          quantity: i.quantity,
          selectedSize: i.selectedSize || '',
        })),
        deliveryMethod,
        discountCode,
        idempotencyKey,
        contact: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
        },
        shippingAddress: {
          line1: line1.trim(),
          line2: line2.trim(),
          city: city.trim(),
          state: stateName.trim(),
          postalCode: postalCode.trim(),
        },
      });

      if (initRes.data?.alreadyPaid && initRes.data?.order) {
        setConfirmedOrder(initRes.data.order);
        clearBag();
        return;
      }

      const { order, razorpay } = initRes.data || {};
      if (!order || !razorpay?.orderId) {
        throw new Error('Checkout session missing payment gateway parameters.');
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay Checkout SDK. Please check your network.');
      }

      const options = {
        key: razorpay.keyId,
        amount: razorpay.amount,
        currency: razorpay.currency || 'INR',
        name: 'LuxeDrape Atelier',
        description: `Order ${order.orderNumber}`,
        order_id: razorpay.orderId,
        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: phone.trim(),
        },
        theme: {
          color: '#682E3B',
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/orders/checkout/verify', {
              orderId: order._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setConfirmedOrder(verifyRes.data?.order || order);
            clearBag();
            toast.success(`Order ${order.orderNumber} confirmed`);
          } catch (verifyErr) {
            setCheckoutError(
              verifyErr.response?.data?.message || 'Payment signature verification failed.'
            );
            toast.error('Payment verification failed');
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            toast('Checkout window closed before payment completion.');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (failure) => {
        setSubmitting(false);
        const desc = failure?.error?.description || 'Payment declined by gateway.';
        setCheckoutError(desc);
        toast.error(desc);
      });
      rzp.open();
    } catch (err) {
      setSubmitting(false);
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Unable to start checkout session.';
      setCheckoutError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#E9DCC5] text-[#211B1B]">
      <SeoHead
        title="Checkout"
        description="Secure LuxeDrape order review and checkout."
        path="/checkout"
        noIndex
      />
      <Navbar />

      <main id="main-content" className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-12">
        {confirmedOrder ? (
          /* ── Confirmed Order Receipt ───────────────────────────────────────── */
          <div className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[14px] p-8 sm:p-12 shadow-[var(--shadow-fabric)] max-w-3xl mx-auto space-y-6">
            <div className="flex items-center gap-3 pb-5 border-b border-[#211B1B]/12">
              <CheckCircle2 className="w-8 h-8 text-[#4E5132]" />
              <div>
                <p className="ld-type-meta text-[#8E4322]">Order Confirmed</p>
                <h1 className="ld-display text-3xl sm:text-4xl text-[#682E3B]">
                  Thank you, {confirmedOrder.contact?.fullName}.
                </h1>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-[10px] bg-[#E9DCC5]/45 border border-[#211B1B]/10">
              <div>
                <span className="ld-mono text-[10px] uppercase tracking-wider text-[#645B51] block">
                  Order Number
                </span>
                <strong className="ld-mono text-base text-[#682E3B]">
                  {confirmedOrder.orderNumber}
                </strong>
              </div>
              <div>
                <span className="ld-mono text-[10px] uppercase tracking-wider text-[#645B51] block">
                  Verified Paid Total
                </span>
                <strong className="ld-type-price text-base text-[#211B1B]">
                  {formatINR(confirmedOrder.totalAmount)}
                </strong>
              </div>
              <div>
                <span className="ld-mono text-[10px] uppercase tracking-wider text-[#645B51] block">
                  Fulfillment Status
                </span>
                <WovenBadge tone="olive">{confirmedOrder.status}</WovenBadge>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={`/orders/track?orderNumber=${encodeURIComponent(
                  confirmedOrder.orderNumber
                )}&email=${encodeURIComponent(confirmedOrder.contact?.email || '')}`}
                className="ld-btn ld-btn--primary"
              >
                <Package className="w-4 h-4" /> Track Order Status
              </Link>
              <Link to="/women" className="ld-btn ld-btn--secondary">
                Continue Exploring
              </Link>
            </div>
          </div>
        ) : bag.length === 0 ? (
          <div className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[14px] p-12 text-center max-w-xl mx-auto space-y-5">
            <img src="/assets/brand/logo-symbol.svg" alt="" className="w-12 h-12 mx-auto" />
            <h1 className="ld-display text-3xl text-[#682E3B]">Your Drape Bag Is Empty</h1>
            <p className="text-sm text-[#645B51]">
              Add garments from our Saree Archive or Shop before proceeding to checkout.
            </p>
            <Link to="/women" className="ld-btn ld-btn--primary">
              Browse Sarees &amp; Archive
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#211B1B]/14">
              <div>
                <Link
                  to="/women"
                  className="inline-flex items-center gap-1.5 ld-mono text-xs text-[#682E3B] hover:underline mb-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
                </Link>
                <h1 className="ld-type-display-lg text-[#682E3B]">
                  Editorial <span className="italic text-[#211B1B]">Checkout</span>
                </h1>
              </div>

              {!customer ? (
                <Link to="/account" className="ld-mono text-xs text-[#8E4322] hover:underline">
                  Have a LuxeDrape account? Sign in &rarr;
                </Link>
              ) : (
                <WovenBadge tone="olive">Signed in as {customer.fullName}</WovenBadge>
              )}
            </div>

            <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Form: Contact, Address, Delivery */}
              <div className="lg:col-span-7 space-y-6">
                <section className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-6 sm:p-8 shadow-[var(--shadow-fabric)] space-y-5">
                  <h2 className="ld-display text-2xl text-[#682E3B]">
                    01. Contact Information
                  </h2>
                  <SilkInput
                    label="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <SilkInput
                      label="Email Address"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <SilkInput
                      label="Phone Number"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </section>

                <section className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-6 sm:p-8 shadow-[var(--shadow-fabric)] space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="ld-display text-2xl text-[#682E3B]">
                      02. Shipping Address
                    </h2>
                    <MapPin className="w-4 h-4 text-[#8E4322]" />
                  </div>

                  {customer?.addresses?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {customer.addresses.map((addr) => (
                        <button
                          key={addr._id}
                          type="button"
                          onClick={() => applySavedAddress(addr)}
                          className="min-h-[38px] px-3 py-1 rounded-[6px] border border-[#682E3B]/25 bg-[#E9DCC5]/45 hover:bg-[#E9DCC5] ld-mono text-[11px] text-[#682E3B] cursor-pointer"
                        >
                          Use Saved: {addr.label} ({addr.city})
                        </button>
                      ))}
                    </div>
                  ) : null}

                  <SilkInput
                    label="Street Address / Apartment"
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    required
                  />
                  <SilkInput
                    label="Landmark / Locality (Optional)"
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <SilkInput
                      label="City"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                    <SilkInput
                      label="State"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      required
                    />
                    <SilkInput
                      label="PIN Code"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      required
                    />
                  </div>
                </section>

                <section className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-6 sm:p-8 shadow-[var(--shadow-fabric)] space-y-4">
                  <h2 className="ld-display text-2xl text-[#682E3B] flex items-center gap-2">
                    <Truck className="w-5 h-5" /> 03. Delivery Method
                  </h2>

                  <div className="space-y-2.5">
                    {(deliveryMethods.length > 0
                      ? deliveryMethods
                      : [
                          { id: 'standard', label: 'Standard Insured Courier (3–5 days)', fee: 199 },
                          { id: 'express', label: 'Express Priority Air (1–2 days)', fee: 399 },
                          { id: 'studio_pickup', label: 'Complimentary Atelier Pickup (Chennai Studio)', fee: 0 },
                        ]
                    ).map((m) => (
                      <label
                        key={m.id}
                        className={`min-h-[48px] p-3.5 rounded-[8px] border flex items-center justify-between gap-3 cursor-pointer ${
                          deliveryMethod === m.id
                            ? 'bg-[#E9DCC5]/65 border-[#682E3B]'
                            : 'bg-[#FFFCF6] border-[#211B1B]/14 hover:border-[#682E3B]/50'
                        }`}
                      >
                        <span className="flex items-center gap-3 text-sm font-medium text-[#211B1B]">
                          <input
                            type="radio"
                            name="deliveryMethod"
                            value={m.id}
                            checked={deliveryMethod === m.id}
                            onChange={() => setDeliveryMethod(m.id)}
                          />
                          <span>{m.label}</span>
                        </span>
                        <span className="ld-type-price text-xs font-semibold text-[#682E3B]">
                          {m.id === 'standard' && (quote?.subtotal || 0) >= 5000
                            ? 'Complimentary'
                            : m.fee === 0
                              ? 'Free'
                              : formatINR(m.fee)}
                        </span>
                      </label>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right Column: Verified Summary & Payment */}
              <aside className="lg:col-span-5 bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-6 sm:p-8 shadow-[var(--shadow-fabric)] space-y-6 lg:sticky lg:top-24">
                <div className="flex items-center justify-between border-b border-[#211B1B]/12 pb-4">
                  <h2 className="ld-display text-2xl text-[#682E3B]">Order Summary</h2>
                  <WovenBadge tone="ivory">Server Verified</WovenBadge>
                </div>

                <ul className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {(quote?.items || bag).map((item, idx) => (
                    <li
                      key={`${item.product || item._id}-${idx}`}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-14 rounded-[6px] overflow-hidden bg-[#E9DCC5] shrink-0">
                          {item.image_path ? (
                            <img src={item.image_path} alt={item.product_name} className="w-full h-full object-cover" />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#211B1B] truncate">{item.product_name}</p>
                          <p className="ld-mono text-[11px] text-[#645B51]">
                            Qty {item.quantity}
                            {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="ld-type-price font-semibold text-[#682E3B] shrink-0">
                        {formatINR(item.lineTotal ?? item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Discount Code Application */}
                <div className="flex gap-2 pt-2 border-t border-[#211B1B]/10">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo (DRAPE10 / ATELIER500)"
                    aria-label="Discount code"
                    className="ld-input text-xs ld-mono uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => setDiscountCode(promoInput.trim().toUpperCase())}
                    className="ld-btn ld-btn--secondary text-xs shrink-0"
                  >
                    Apply
                  </button>
                </div>

                {quote?.discountMessage ? (
                  <p className="ld-mono text-[11px] text-[#8E4322]">{quote.discountMessage}</p>
                ) : null}

                {quoting ? (
                  <div className="py-4 flex justify-center">
                    <LoadingSpinner size="sm" label="Calculating verified totals" />
                  </div>
                ) : quoteError ? (
                  <p role="alert" className="text-xs text-[#682E3B]">{quoteError}</p>
                ) : quote ? (
                  <div className="space-y-2 text-sm pt-2 border-t border-[#211B1B]/12">
                    <div className="flex justify-between text-[#645B51]">
                      <span>Subtotal</span>
                      <span className="ld-type-price text-[#211B1B]">{formatINR(quote.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#645B51]">
                      <span>Shipping</span>
                      <span className="ld-type-price text-[#211B1B]">
                        {quote.shippingFee === 0 ? 'Complimentary' : formatINR(quote.shippingFee)}
                      </span>
                    </div>
                    {quote.discountAmount > 0 ? (
                      <div className="flex justify-between text-[#8E4322]">
                        <span>Discount ({quote.discountCode})</span>
                        <span className="ld-type-price">-{formatINR(quote.discountAmount)}</span>
                      </div>
                    ) : null}
                    <div className="flex justify-between items-center pt-3 border-t border-[#211B1B]/14 text-base font-semibold text-[#682E3B]">
                      <span>Verified Order Total</span>
                      <span className="ld-type-price text-2xl">{formatINR(quote.totalAmount)}</span>
                    </div>
                  </div>
                ) : null}

                {checkoutError ? (
                  <div
                    role="alert"
                    className="p-3.5 rounded-[8px] bg-[#682E3B]/10 border border-[#682E3B] text-xs font-medium text-[#682E3B]"
                  >
                    {checkoutError}
                  </div>
                ) : null}

                <SilkButton
                  type="submit"
                  variant="accent"
                  loading={submitting}
                  disabled={quoting || Boolean(quoteError) || !quote}
                  className="w-full"
                >
                  <Lock className="w-4 h-4 inline mr-1.5" />
                  Pay Securely with Razorpay <ArrowRight className="w-4 h-4 inline ml-1" />
                </SilkButton>

                <p className="text-[11px] text-[#645B51] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#4E5132] shrink-0" />
                  Card and UPI payments are processed exclusively through Razorpay with server-side HMAC verification. LuxeDrape never stores raw card details.
                </p>
              </aside>
            </form>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

