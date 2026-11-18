import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Package, Search } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SeoHead from '../components/seo/SeoHead';
import { SilkButton, SilkInput, WovenBadge } from '../components/ui/LuxeUI';
import api from '../lib/api';

const TRACKING_STEPS = [
  'Order placed',
  'Processing',
  'Dispatched',
  'Out for delivery',
  'Delivered',
];

const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('orderNumber') || '');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  const performLookup = useCallback(async (num, mail) => {
    if (!num?.trim() || !mail?.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/orders/track', {
        params: { orderNumber: num.trim(), email: mail.trim() },
      });
      setOrder(res.data?.data || null);
    } catch (err) {
      setOrder(null);
      setError(err.response?.data?.message || 'Unable to locate order.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const qNum = searchParams.get('orderNumber');
    const qMail = searchParams.get('email');
    if (qNum && qMail) {
      performLookup(qNum, qMail);
    }
  }, [searchParams, performLookup]);

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(orderNumber, email);
  };

  const activeStepIdx = order ? Math.max(0, TRACKING_STEPS.indexOf(order.status)) : -1;

  return (
    <div className="min-h-screen flex flex-col bg-[#E9DCC5] text-[#211B1B]">
      <SeoHead
        title="Track Order"
        description="Check live fulfillment stages for your LuxeDrape order."
        path="/orders/track"
        noIndex
      />
      <Navbar />

      <main id="main-content" className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-14 space-y-8">
        <div className="space-y-2">
          <WovenBadge tone="ivory">Fulfillment Timeline</WovenBadge>
          <h1 className="ld-type-display-lg text-[#682E3B]">
            Track Your <span className="italic text-[#211B1B]">LuxeDrape Order</span>
          </h1>
          <p className="text-sm text-[#645B51]">
            Enter your order reference and checkout email to inspect real dispatch milestones.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end shadow-[var(--shadow-fabric)]"
        >
          <SilkInput
            label="Order Number"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="LD-ORD-XXXXXX"
            required
          />
          <SilkInput
            label="Checkout Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
          <SilkButton type="submit" loading={loading}>
            <Search className="w-4 h-4 inline mr-1" /> Track Order
          </SilkButton>
        </form>

        {error ? (
          <div role="alert" className="p-4 rounded-[8px] bg-[#682E3B]/10 border border-[#682E3B] text-xs font-medium text-[#682E3B]">
            {error}
          </div>
        ) : null}

        {order ? (
          <div className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-6 sm:p-8 space-y-6 shadow-[var(--shadow-fabric)]">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#211B1B]/12">
              <div className="flex items-center gap-3">
                <Package className="w-6 h-6 text-[#682E3B]" />
                <div>
                  <span className="ld-mono text-sm font-semibold text-[#682E3B]">
                    {order.orderNumber}
                  </span>
                  <p className="ld-mono text-xs text-[#645B51]">
                    Total: {formatINR(order.totalAmount)} · Payment: {order.paymentStatus}
                  </p>
                </div>
              </div>
              <WovenBadge tone="copper">{order.status}</WovenBadge>
            </div>

            {/* 5-Stage Tracking Matrix */}
            <ol className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {TRACKING_STEPS.map((stepName, idx) => {
                const completed = idx <= activeStepIdx;
                const current = idx === activeStepIdx;
                return (
                  <li
                    key={stepName}
                    className={`p-3.5 rounded-[8px] border space-y-1.5 ${
                      current
                        ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                        : completed
                          ? 'bg-[#E9DCC5] border-[#682E3B]/35 text-[#211B1B]'
                          : 'bg-[#FFFCF6] border-[#211B1B]/12 text-[#645B51]'
                    }`}
                  >
                    <div className="flex items-center justify-between ld-mono text-[10px]">
                      <span>0{idx + 1}</span>
                      {completed ? <Check className="w-3.5 h-3.5 text-[#C16B45]" /> : null}
                    </div>
                    <p className="text-xs font-semibold">{stepName}</p>
                  </li>
                );
              })}
            </ol>

            {order.statusHistory?.length > 0 ? (
              <div className="pt-4 border-t border-[#211B1B]/10 space-y-2">
                <h2 className="ld-mono text-xs uppercase tracking-wider text-[#8E4322]">
                  Timestamped Activity Log
                </h2>
                <ul className="space-y-1.5 text-xs text-[#211B1B]">
                  {order.statusHistory.map((h, i) => (
                    <li key={i} className="flex flex-wrap justify-between gap-2">
                      <span>
                        <strong>{h.status}</strong> — {h.note}
                      </span>
                      <span className="ld-mono text-[#645B51]">
                        {new Date(h.timestamp).toLocaleString('en-IN')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="pt-2 flex justify-end">
              <Link to="/women" className="ld-mono text-xs text-[#682E3B] hover:underline">
                Return to Archive &rarr;
              </Link>
            </div>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}

