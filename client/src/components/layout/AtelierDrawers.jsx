import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Search, Trash2, Heart, ArrowRight } from 'lucide-react';
import api from '../../lib/api';
import { useAtelier } from '../../store/atelierStore';
import { SilkCartPanel, SilkModal } from '../ui/LuxeUI';
import LoadingSpinner from '../ui/LoadingSpinner';

const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function AtelierDrawers() {
  const {
    bag,
    bagCount,
    bagSubtotal,
    wishlist,
    discountCode,
    setDiscountCode,
    deliveryMethod,
    updateBagQuantity,
    removeFromBag,
    clearBag,
    toggleWishlist,
    addToBag,
    searchOpen,
    setSearchOpen,
    wishlistOpen,
    setWishlistOpen,
    bagOpen,
    setBagOpen,
    bookingOpen,
    setBookingOpen,
    bookingPreset,
  } = useAtelier();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Authoritative server-calculated bag quote
  const [promoInput, setPromoInput] = useState(discountCode || '');
  const [quote, setQuote] = useState(null);
  const [quoting, setQuoting] = useState(false);

  useEffect(() => {
    setPromoInput(discountCode || '');
  }, [discountCode]);

  useEffect(() => {
    if (!bagOpen || bag.length === 0) {
      setQuote(null);
      return undefined;
    }
    let active = true;
    setQuoting(true);
    api
      .post('/orders/quote', {
        items: bag.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
          selectedSize: item.selectedSize || '',
        })),
        deliveryMethod,
        discountCode,
      })
      .then((res) => {
        if (active) setQuote(res.data?.data || null);
      })
      .catch(() => {
        if (active) setQuote(null);
      })
      .finally(() => {
        if (active) setQuoting(false);
      });

    return () => {
      active = false;
    };
  }, [bagOpen, bag, deliveryMethod, discountCode]);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const trimmed = query.trim();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get('/products', {
          params: trimmed ? { search: trimmed, limit: 6 } : { limit: 6 },
        });
        setResults(res.data?.data || []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => window.clearTimeout(timer);
  }, [query, searchOpen]);

  const handleApplyPromo = (event) => {
    event.preventDefault();
    setDiscountCode(promoInput.trim().toUpperCase());
  };

  const displaySubtotal = quote ? quote.subtotal : bagSubtotal;
  const displayShipping = quote ? quote.shippingFee : bagSubtotal >= 5000 ? 0 : 199;
  const displayDiscount = quote ? quote.discountAmount : 0;
  const displayTotal = quote
    ? quote.totalAmount
    : Math.max(0, displaySubtotal + displayShipping - displayDiscount);

  return (
    <>
      {/* 1. Live Search Modal */}
      <SilkModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        eyebrow="Archive Search // Live Catalog"
        title="Find Sarees, Weaves & Silhouettes"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#682E3B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Kanjeevaram, organza, silk, bridal..."
              aria-label="Search catalog pieces"
              autoFocus
              className="ld-input pl-11"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {['Sarees', 'Silk', 'Bridal', 'Lehengas', 'Kurtas'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="min-h-[36px] px-3 py-1 rounded-[6px] border border-[#682E3B]/25 bg-[#E9DCC5]/55 hover:bg-[#E9DCC5] text-xs font-medium text-[#682E3B] transition-colors cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>

          {searching ? (
            <div className="py-10 flex justify-center">
              <LoadingSpinner label="Searching archive" />
            </div>
          ) : results.length > 0 ? (
            <ul className="divide-y divide-[#211B1B]/10 max-h-80 overflow-y-auto">
              {results.map((item) => (
                <li key={item._id} className="py-3 flex items-center justify-between gap-4">
                  <Link
                    to={`/product/${item._id}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3.5 min-w-0 group flex-1"
                  >
                    <div className="w-12 h-14 rounded-[6px] overflow-hidden bg-[#E9DCC5] border border-[#211B1B]/12 shrink-0 flex items-center justify-center">
                      {item.image_path ? (
                        <img
                          src={item.image_path}
                          alt={item.product_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src="/assets/brand/logo-symbol.svg"
                          alt=""
                          className="w-6 h-6 opacity-75"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-[#211B1B] group-hover:text-[#682E3B] truncate">
                        {item.product_name}
                      </p>
                      <p className="ld-mono text-[11px] text-[#645B51] truncate">
                        {item.category} · {item.sub_category}
                        {item.fabric ? ` · ${item.fabric}` : ''}
                      </p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="ld-type-price text-sm font-semibold text-[#682E3B]">
                      {formatINR(item.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToBag(item)}
                      className="min-h-[38px] px-3 rounded-[6px] border border-[#682E3B]/35 text-xs font-semibold text-[#682E3B] hover:bg-[#682E3B] hover:text-[#FFFCF6] transition-colors cursor-pointer"
                    >
                      Bag
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-8 text-center text-sm text-[#645B51]">
              No matching garments found in the live archive.{' '}
              <Link
                to="/women"
                onClick={() => setSearchOpen(false)}
                className="underline text-[#682E3B] font-medium"
              >
                Browse full collection
              </Link>
            </div>
          )}
        </div>
      </SilkModal>

      {/* 2. Wishlist Modal */}
      <SilkModal
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        eyebrow="Personal Folio"
        title={`Saved Weaves (${wishlist.length})`}
        maxWidth="max-w-xl"
      >
        {wishlist.length === 0 ? (
          <div className="py-8 text-center space-y-4">
            <Heart className="w-8 h-8 text-[#B98283] mx-auto" />
            <p className="text-sm text-[#645B51]">
              Save sarees and weaves as you explore our collections to compare drapes side by side.
            </p>
            <Link
              to="/women"
              onClick={() => setWishlistOpen(false)}
              className="ld-btn ld-btn--primary"
            >
              Explore Sarees &amp; Collections
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-[#211B1B]/10 max-h-80 overflow-y-auto">
            {wishlist.map((item) => (
              <li key={item._id} className="py-3.5 flex items-center justify-between gap-4">
                <Link
                  to={`/product/${item._id}`}
                  onClick={() => setWishlistOpen(false)}
                  className="flex items-center gap-3 min-w-0 flex-1"
                >
                  <div className="w-12 h-14 rounded-[6px] overflow-hidden bg-[#E9DCC5] shrink-0 flex items-center justify-center">
                    {item.image_path ? (
                      <img src={item.image_path} alt={item.product_name} className="w-full h-full object-cover" />
                    ) : (
                      <img src="/assets/brand/logo-symbol.svg" alt="" className="w-6 h-6" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-[#211B1B] truncate">{item.product_name}</p>
                    <p className="ld-mono text-[11px] text-[#645B51]">{formatINR(item.price)}</p>
                  </div>
                </Link>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => addToBag(item)}
                    className="min-h-[38px] px-3 rounded-[6px] bg-[#682E3B] text-[#FFFCF6] text-xs font-semibold hover:bg-[#4F212B] transition-colors cursor-pointer"
                  >
                    Move to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(item)}
                    aria-label={`Remove ${item.product_name} from wishlist`}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] text-[#645B51] hover:text-[#682E3B] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SilkModal>

      {/* 3. Shopping Bag Drawer — Floating Mulberry Satin Panel */}
      {bagOpen ? (
        <div
          className="fixed inset-0 z-[120] bg-[#211B1B]/60 backdrop-blur-sm flex justify-end p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBagOpen(false);
          }}
        >
          <SilkCartPanel
            title="Your Drape Bag"
            count={bagCount}
            className="w-full max-w-md h-full flex flex-col justify-between overflow-y-auto"
            footer={
              <div className="space-y-4">
                {bag.length > 0 ? (
                  <>
                    {/* Discount code application */}
                    <form onSubmit={handleApplyPromo} className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo (e.g. DRAPE10)"
                        aria-label="Discount code"
                        className="flex-1 min-h-[40px] px-3 rounded-[6px] bg-[#4F212B] border border-[#E9DCC5]/25 text-xs text-[#FFFCF6] placeholder-[#CFC5B7]/70 ld-mono uppercase"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] px-3.5 rounded-[6px] bg-[#E9DCC5] text-[#682E3B] text-xs font-semibold hover:bg-[#FFFCF6] cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>

                    {quote?.discountMessage ? (
                      <p className="ld-mono text-[11px] text-[#E2A284]">
                        {quote.discountMessage}
                      </p>
                    ) : null}

                    {/* Authoritative Subtotal, Shipping, Discount & Total */}
                    <div className="space-y-1.5 text-xs text-[#E3D6C3]">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span className="ld-type-price">{formatINR(displaySubtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping Estimate</span>
                        <span className="ld-type-price">
                          {displayShipping === 0 ? 'Complimentary' : formatINR(displayShipping)}
                        </span>
                      </div>
                      {displayDiscount > 0 ? (
                        <div className="flex justify-between text-[#E2A284]">
                          <span>Discount ({quote?.discountCode})</span>
                          <span className="ld-type-price">-{formatINR(displayDiscount)}</span>
                        </div>
                      ) : null}
                      <div className="flex justify-between items-center pt-2 border-t border-[#E9DCC5]/20 text-sm font-semibold text-[#FFFCF6]">
                        <span>Order Total {quoting ? '…' : ''}</span>
                        <span className="ld-type-price text-lg">{formatINR(displayTotal)}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Link
                        to="/checkout"
                        onClick={() => setBagOpen(false)}
                        className="ld-btn ld-btn--accent w-full"
                      >
                        Proceed to Checkout <ArrowRight className="w-4 h-4" />
                      </Link>
                      <div className="flex gap-2">
                        <Link
                          to="/women"
                          onClick={() => setBagOpen(false)}
                          className="ld-btn ld-btn--secondary flex-1 text-xs"
                        >
                          Continue Shopping
                        </Link>
                        <button
                          type="button"
                          onClick={clearBag}
                          className="ld-btn ld-btn--outline text-xs"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setBagOpen(false)}
                    className="w-full min-h-[44px] text-xs ld-mono uppercase tracking-widest text-[#E9DCC5] hover:text-[#FFFCF6] underline cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                )}
              </div>
            }
          >
            {bag.length === 0 ? (
              <div className="py-12 text-center space-y-4">
                <img
                  src="/assets/brand/logo-symbol-light.svg"
                  alt=""
                  className="w-12 h-12 mx-auto opacity-85"
                />
                <p className="text-sm text-[#E3D6C3] max-w-xs mx-auto">
                  Your drape bag is empty. Select garments from the archive to calculate insured shipping and proceed cleanly to checkout.
                </p>
                <Link
                  to="/women"
                  onClick={() => setBagOpen(false)}
                  className="ld-btn ld-btn--secondary"
                >
                  Continue Shopping
                </Link>
              </div>
            ) : (
              <ul className="space-y-3 max-h-[40vh] overflow-y-auto pr-1">
                {bag.map((item) => {
                  const rowKey = item.itemKey || item._id;
                  return (
                    <li
                      key={rowKey}
                      className="p-3 rounded-[10px] bg-[#4F212B]/80 border border-[#E9DCC5]/18 flex items-center gap-3"
                    >
                      <div className="w-14 h-16 rounded-[6px] overflow-hidden bg-[#211B1B] shrink-0 flex items-center justify-center">
                        {item.image_path ? (
                          <img
                            src={item.image_path}
                            alt={item.product_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src="/assets/brand/logo-symbol-light.svg"
                            alt=""
                            className="w-6 h-6"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${item._id}`}
                          onClick={() => setBagOpen(false)}
                          className="text-sm font-medium text-[#FFFCF6] hover:text-[#E9DCC5] truncate block"
                        >
                          {item.product_name}
                        </Link>
                        <p className="ld-mono text-[11px] text-[#E2A284]">
                          {formatINR(item.price)}
                          {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => updateBagQuantity(rowKey, -1)}
                            aria-label={`Decrease quantity of ${item.product_name}`}
                            className="min-w-[32px] min-h-[32px] rounded-[4px] border border-[#E9DCC5]/25 inline-flex items-center justify-center text-[#FFFCF6] hover:bg-[#682E3B] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="ld-mono text-xs px-1.5 text-[#FFFCF6]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateBagQuantity(rowKey, 1)}
                            aria-label={`Increase quantity of ${item.product_name}`}
                            className="min-w-[32px] min-h-[32px] rounded-[4px] border border-[#E9DCC5]/25 inline-flex items-center justify-center text-[#FFFCF6] hover:bg-[#682E3B] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromBag(rowKey)}
                        aria-label={`Remove ${item.product_name}`}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#E3D6C3] hover:text-[#FFFCF6] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </SilkCartPanel>
        </div>
      ) : null}

      {/* 4. Quick Draping Handoff Modal */}
      <SilkModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        eyebrow="The Art // Live Scheduler"
        title="Book a Draping Session"
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#645B51] leading-relaxed">
            Selected focus: <strong className="text-[#211B1B]">{bookingPreset}</strong>. Choose your preferred service tier, inspect live studio or on-location calendar availability, and confirm with a reference number.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              { id: 'bridal-draping', label: 'Bridal Draping · ₹4,500' },
              { id: 'reception-draping', label: 'Reception Draping · ₹3,500' },
              { id: 'traditional-draping', label: 'Traditional Draping · ₹2,500' },
              { id: 'contemporary-draping', label: 'Contemporary Draping · ₹3,000' },
              { id: 'event-draping', label: 'Event Draping · ₹2,200' },
              { id: 'personal-styling', label: 'Personal Styling · ₹1,800' },
            ].map((svc) => (
              <Link
                key={svc.id}
                to={`/draping?service=${svc.id}`}
                onClick={() => setBookingOpen(false)}
                className="min-h-[44px] px-3.5 py-2 rounded-[6px] border border-[#682E3B]/25 bg-[#E9DCC5]/45 hover:bg-[#682E3B] hover:text-[#FFFCF6] text-xs font-medium text-[#211B1B] flex items-center justify-between transition-colors"
              >
                <span>{svc.label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ))}
          </div>
          <div className="pt-2 flex justify-end">
            <Link
              to="/draping"
              onClick={() => setBookingOpen(false)}
              className="ld-btn ld-btn--accent text-xs"
            >
              Open Full Booking Calendar <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </SilkModal>
    </>
  );
}
