import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SeoHead from '../components/seo/SeoHead';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ProductCard from '../components/ui/ProductCard';
import QuickViewModal from '../components/ui/QuickViewModal';
import { SilkButton, SilkTabs, WovenBadge } from '../components/ui/LuxeUI';
import api from '../lib/api';
import { useAtelier } from '../store/atelierStore';

const formatINR = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

const INSPECTION_VIEWS = [
  { id: 'front', label: 'Front View', scale: 1, origin: '50% 45%' },
  { id: 'draped', label: 'Draped Fall', scale: 1.28, origin: '50% 68%' },
  { id: 'macro', label: 'Fabric Close-Up', scale: 1.85, origin: '48% 36%' },
  { id: 'border', label: 'Border Detail', scale: 1.75, origin: '68% 76%' },
  { id: 'blouse', label: 'Upper & Pallu', scale: 1.55, origin: '42% 18%' },
];

const DOSSIER_TABS = [
  { id: 'details', label: 'Textile & Fit' },
  { id: 'shipping', label: 'Shipping & Returns' },
];

function extractColourNote(product) {
  const hay = `${product?.product_name || ''} ${product?.description || ''}`.toLowerCase();
  const known = [
    ['mulberry', 'Mulberry Wine'],
    ['wine', 'Deep Wine'],
    ['ivory', 'Antique Ivory'],
    ['cream', 'Cream'],
    ['copper', 'Burnt Copper'],
    ['rose', 'Dusty Rose'],
    ['olive', 'Muted Olive'],
    ['emerald', 'Emerald'],
    ['gold', 'Antique Gold'],
    ['black', 'Charcoal Ink'],
    ['maroon', 'Maroon'],
    ['red', 'Crimson'],
    ['crimson', 'Crimson'],
    ['indigo', 'Indigo'],
    ['mustard', 'Mustard'],
  ];
  const matched = known.find(([kw]) => hay.includes(kw));
  return matched ? matched[1] : 'As Photographed';
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToBag, toggleWishlist, isWishlisted, openBooking } = useAtelier();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeView, setActiveView] = useState(INSPECTION_VIEWS[0]);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [dossierTab, setDossierTab] = useState('details');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/products/${id}`);
        if (!active) return;
        const item = res.data?.data;
        setProduct(item);
        setSelectedSize(item?.sizes_available?.[0] || '');
        setQuantity(1);
        setActiveView(INSPECTION_VIEWS[0]);
        setZoomActive(false);

        if (item?.category) {
          const relRes = await api.get('/products', {
            params: { category: item.category, limit: 6 },
          });
          if (!active) return;
          const items = (relRes.data?.data || []).filter((p) => p._id !== item._id).slice(0, 3);
          setRelated(items);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Unable to locate this piece in the archive.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [id]);

  const handlePointerMove = (event) => {
    if (!zoomActive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  };

  const isAvailable = product?.is_active !== false;
  const saved = product ? isWishlisted(product._id) : false;
  const isSaree = product?.sub_category?.toLowerCase().includes('saree');

  const computedScale = zoomActive ? 2.15 : activeView.scale;
  const computedOrigin = zoomActive ? zoomOrigin : activeView.origin;

  return (
    <div className="min-h-screen flex flex-col bg-[#E9DCC5] text-[#211B1B]">
      <SeoHead
        title={product ? `${product.product_name}` : 'Archive Garment'}
        description={product?.description || 'Explore textile details and atelier styling on LuxeDrape.'}
        path={`/product/${id}`}
        image={product?.image_path || '/assets/images/abstract-silk-glass.webp'}
        type={product ? 'product' : 'website'}
        structuredData={
          product
            ? [
                {
                  '@context': 'https://schema.org',
                  '@type': 'BreadcrumbList',
                  itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
                    { '@type': 'ListItem', position: 2, name: product.category, item: `${window.location.origin}/${product.category.toLowerCase()}` },
                    { '@type': 'ListItem', position: 3, name: product.product_name, item: `${window.location.origin}/product/${product._id}` },
                  ],
                },
                {
                  '@context': 'https://schema.org',
                  '@type': 'Product',
                  name: product.product_name,
                  description: product.description,
                  sku: product.product_number || product._id,
                  material: product.fabric,
                  image: product.image_path ? `${window.location.origin}${product.image_path}` : undefined,
                  offers: {
                    '@type': 'Offer',
                    priceCurrency: 'INR',
                    price: Number(product.price),
                    availability:
                      product.is_active !== false
                        ? 'https://schema.org/InStock'
                        : 'https://schema.org/OutOfStock',
                  },
                },
              ]
            : null
        }
      />
      <Navbar />

      <main id="main-content" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-10">
        {/* Breadcrumb */}
        {product ? (
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 ld-mono text-xs uppercase tracking-wider text-[#645B51] mb-8"
          >
            <Link to="/" className="hover:text-[#682E3B] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#8E4322]" />
            <Link
              to={`/${product.category.toLowerCase()}`}
              className="hover:text-[#682E3B] transition-colors"
            >
              {product.category}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#8E4322]" />
            <span className="text-[#682E3B] font-semibold line-clamp-1">
              {product.product_name}
            </span>
          </nav>
        ) : null}

        {loading ? (
          <div className="py-32 flex justify-center">
            <LoadingSpinner size="lg" label="Loading garment sheet" />
          </div>
        ) : null}

        {error && !loading ? (
          <div className="max-w-md mx-auto my-20 p-8 rounded-[12px] bg-[#FFFCF6] border border-[#211B1B]/14 text-center space-y-4">
            <img src="/assets/brand/logo-symbol.svg" alt="" className="w-10 h-10 mx-auto" />
            <h1 className="ld-display text-2xl text-[#682E3B]">Archive Piece Unavailable</h1>
            <p className="text-sm text-[#645B51]">{error}</p>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="ld-btn ld-btn--secondary text-xs"
            >
              <ArrowLeft className="w-4 h-4" /> Return to Shop
            </button>
          </div>
        ) : null}

        {product && !loading ? (
          <div className="space-y-16">
            {/* Top Split: Optical Inspection Gallery + Product Dossier */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Gallery & Optical Zoom */}
              <div className="lg:col-span-6 space-y-4">
                <div
                  onMouseMove={handlePointerMove}
                  onMouseLeave={() => setZoomActive(false)}
                  onClick={() => setZoomActive((z) => !z)}
                  className="relative aspect-[3/4] rounded-[12px] overflow-hidden bg-[#FFFCF6] border border-[#211B1B]/14 shadow-[var(--shadow-fabric)] cursor-zoom-in select-none"
                >
                  {product.image_path ? (
                    <img
                      src={product.image_path}
                      alt={`${product.product_name} — ${activeView.label}`}
                      style={{
                        transform: `scale(${computedScale})`,
                        transformOrigin: computedOrigin,
                      }}
                      className="w-full h-full object-cover transition-transform duration-300 ease-out"
                    />
                  ) : (
                    <div className="w-full h-full ld-silk-weave flex flex-col items-center justify-center p-8 text-center">
                      <img src="/assets/brand/logo-symbol.svg" alt="" className="w-14 h-14 mb-3" />
                      <p className="ld-display italic text-2xl text-[#682E3B]">
                        LuxeDrape Archive Plate
                      </p>
                      <p className="ld-mono text-xs text-[#645B51] mt-1">
                        {product.sub_category} · {product.fabric}
                      </p>
                    </div>
                  )}

                  {product.image_path ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoomActive((z) => !z);
                      }}
                      aria-label={zoomActive ? 'Reset zoom' : 'Zoom weave detail'}
                      className="absolute bottom-3.5 right-3.5 min-h-[44px] px-3 rounded-[6px] bg-[#211B1B]/85 text-[#FFFCF6] ld-mono text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {zoomActive ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                      <span>{zoomActive ? '1.0x View' : '2.1x Loupe'}</span>
                    </button>
                  ) : null}
                </div>

                {/* Inspection View Presets (focal zoom crops of uploaded photography) */}
                {product.image_path ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Inspection view focus">
                      {INSPECTION_VIEWS.map((view) => {
                        const active = activeView.id === view.id && !zoomActive;
                        return (
                          <button
                            key={view.id}
                            type="button"
                            onClick={() => {
                              setZoomActive(false);
                              setActiveView(view);
                            }}
                            className={`min-h-[40px] px-3 py-1.5 rounded-[6px] ld-mono text-[11px] border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                                : 'bg-[#FFFCF6] border-[#211B1B]/14 text-[#211B1B] hover:border-[#682E3B]'
                            }`}
                          >
                            {view.label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="ld-mono text-[10px] text-[#645B51]">
                      Optical focus presets inspect the authentic garment photograph above.
                    </p>
                  </div>
                ) : null}
              </div>

              {/* Right Garment Dossier & Purchase Controls */}
              <div className="lg:col-span-6 bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-6 sm:p-9 shadow-[var(--shadow-fabric)] space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <WovenBadge tone="ivory">{product.category}</WovenBadge>
                    <WovenBadge tone="copper">{product.sub_category}</WovenBadge>
                  </div>
                  <span
                    className={`ld-mono text-[11px] px-2.5 py-1 rounded-[4px] border ${
                      isAvailable
                        ? 'bg-[#777B50]/12 border-[#777B50]/40 text-[#4E5132]'
                        : 'bg-[#211B1B] border-[#211B1B] text-[#E9DCC5]'
                    }`}
                  >
                    {isAvailable ? 'Available' : 'Currently Archived'}
                  </span>
                </div>

                <div className="space-y-2 pb-5 border-b border-[#211B1B]/12">
                  {product.product_number ? (
                    <p className="ld-mono text-xs text-[#645B51]">SKU // {product.product_number}</p>
                  ) : null}
                  <h1 className="ld-type-display-lg text-[#211B1B]">{product.product_name}</h1>
                  <p className="ld-type-price text-3xl font-semibold text-[#682E3B] pt-1">
                    {formatINR(product.price)}
                  </p>
                </div>

                <p className="text-sm sm:text-base text-[#211B1B] leading-relaxed">
                  {product.description}
                </p>

                {/* Size / Fit Matrix (strictly from real sizes_available) */}
                {product.sizes_available?.length > 0 ? (
                  <div className="space-y-2.5">
                    <span className="ld-mono text-[11px] uppercase tracking-wider text-[#645B51] block">
                      Available Fit / Sizing
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {ALL_SIZES.map((size) => {
                        const available = product.sizes_available.includes(size);
                        const chosen = selectedSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            disabled={!available}
                            onClick={() => available && setSelectedSize(size)}
                            className={`min-w-[48px] min-h-[44px] px-3.5 rounded-[6px] ld-mono text-xs border transition-colors ${
                              !available
                                ? 'border-[#211B1B]/10 bg-[#E9DCC5]/30 text-[#645B51]/60 line-through cursor-not-allowed'
                                : chosen
                                  ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6] cursor-pointer'
                                  : 'bg-[#FFFCF6] border-[#211B1B]/22 text-[#211B1B] hover:border-[#682E3B] cursor-pointer'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {/* Quantity, Add to Bag, Wishlist */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div className="inline-flex items-center border border-[#211B1B]/22 rounded-[6px] bg-[#FFFCF6]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#211B1B] hover:text-[#682E3B] cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="ld-mono text-sm px-3">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#211B1B] hover:text-[#682E3B] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <SilkButton
                    disabled={!isAvailable}
                    onClick={() => addToBag(product, quantity, selectedSize)}
                    className="flex-1 min-w-[180px]"
                  >
                    <ShoppingBag className="w-4 h-4 inline mr-1.5" />
                    {isAvailable ? 'Add to Bag' : 'Unavailable'}
                  </SilkButton>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                    className={`min-w-[44px] min-h-[44px] px-3 inline-flex items-center justify-center gap-1.5 rounded-[6px] border cursor-pointer ${
                      saved
                        ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                        : 'border-[#B98283] text-[#682E3B] hover:bg-[#E9DCC5]/45'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                    <span className="text-xs font-semibold hidden sm:inline">
                      {saved ? 'Saved' : 'Wishlist'}
                    </span>
                  </button>
                </div>

                {/* Professional Draping Cross-Sell */}
                <div className="p-4 rounded-[8px] bg-[#E9DCC5]/55 border border-[#682E3B]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="ld-type-meta text-[#8E4322]">Complete the Experience</p>
                    <p className="text-sm font-medium text-[#211B1B]">
                      Pair with professional pre-pleating &amp; personal draping.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBooking(`Draping Session: ${product.product_name}`)}
                    className="ld-btn ld-btn--secondary text-xs shrink-0"
                  >
                    <Calendar className="w-3.5 h-3.5" /> Book Draping
                  </button>
                </div>

                {/* Structured Honest Information Tabs */}
                <div className="space-y-4 pt-2">
                  <SilkTabs
                    tabs={DOSSIER_TABS}
                    activeId={dossierTab}
                    onChange={setDossierTab}
                  />

                  {dossierTab === 'details' ? (
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-[#E9DCC5]/35 p-4 rounded-[8px] border border-[#211B1B]/10">
                      <div>
                        <dt className="ld-mono text-[10px] uppercase tracking-wider text-[#645B51]">
                          Fabric (Catalog Record)
                        </dt>
                        <dd className="font-semibold text-[#211B1B] mt-0.5">
                          {product.fabric || 'Listed on request'}
                        </dd>
                      </div>
                      <div>
                        <dt className="ld-mono text-[10px] uppercase tracking-wider text-[#645B51]">
                          Colour Note
                        </dt>
                        <dd className="font-semibold text-[#211B1B] mt-0.5">
                          {extractColourNote(product)}
                        </dd>
                      </div>
                      <div>
                        <dt className="ld-mono text-[10px] uppercase tracking-wider text-[#645B51]">
                          Length &amp; Blouse Format
                        </dt>
                        <dd className="text-[#211B1B] mt-0.5">
                          {isSaree
                            ? 'Standard 5.5m drape + 0.8m unstitched blouse norm (unless noted in description)'
                            : `Standard ${product.sub_category} tailoring`}
                        </dd>
                      </div>
                      <div>
                        <dt className="ld-mono text-[10px] uppercase tracking-wider text-[#645B51]">
                          Care Guidance
                        </dt>
                        <dd className="text-[#211B1B] mt-0.5">
                          Dry clean recommended for silk &amp; zari weaves; store folded in unbleached muslin.
                        </dd>
                      </div>
                    </dl>
                  ) : (
                    <div className="text-sm bg-[#E9DCC5]/35 p-4 rounded-[8px] border border-[#211B1B]/10 space-y-2 text-[#211B1B]">
                      <p>
                        <strong>Dispatch &amp; Shipping:</strong> Prepared in our atelier within 2–4 business days with insured doorstep courier across India.
                      </p>
                      <p>
                        <strong>Returns &amp; Exchanges:</strong> Unworn, un-altered pieces with intact tags are eligible for exchange or return within 7 days of delivery.
                      </p>
                    </div>
                  )}
                </div>

                {/* Styling & Blouse Suggestion Cross-Sell */}
                <div className="pt-4 border-t border-[#211B1B]/10 text-xs text-[#645B51] space-y-1.5">
                  <p className="ld-mono uppercase tracking-wider text-[10px] text-[#8E4322]">
                    Atelier Styling Notes
                  </p>
                  <p>
                    Blouse &amp; Accessories Suggestion: Complement {product.fabric || 'this weave'} with a boat-neck or elbow-sleeve raw silk blouse, antique oxidized studs, and sculptural brass pins.
                  </p>
                </div>
              </div>
            </div>

            {/* Related Archive Pieces (Live Backend Data) */}
            {related.length > 0 ? (
              <section className="pt-12 border-t border-[#211B1B]/14">
                <div className="flex items-end justify-between gap-4 mb-8">
                  <div>
                    <p className="ld-type-meta text-[#8E4322]">Complete the Look</p>
                    <h2 className="ld-type-display-md text-[#682E3B]">
                      Companion Archive Pieces
                    </h2>
                  </div>
                  <Link
                    to={`/${product.category.toLowerCase()}`}
                    className="ld-mono text-xs text-[#682E3B] hover:underline"
                  >
                    View all {product.category} &rarr;
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {related.map((rel) => (
                    <ProductCard
                      key={rel._id}
                      product={rel}
                      onQuickView={setQuickViewProduct}
                    />
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        ) : null}
      </main>

      <Footer />

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
