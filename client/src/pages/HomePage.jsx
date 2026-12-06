import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Calendar,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SeoHead from '../components/seo/SeoHead';
import SkeletonCard from '../components/ui/SkeletonCard';
import {
  BayerDitherCanvas,
  CampaignFrame,
  MonogramWatermark,
} from '../components/fx/AnalogSilk';
import {
  SilkButton,
  SilkModal,
  SilkTabs,
  SilkTooltip,
  WovenBadge,
} from '../components/ui/LuxeUI';
import { useProducts } from '../hooks/useProducts';
import { subscribeToCatalogUpdates } from '../lib/broadcast';
import { triggerTrackingPulse, observeSilkReveals } from '../lib/analogSilk';
import { useAtelier } from '../store/atelierStore';

const formatINR = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

const HERO_PLATES = [
  {
    code: '01',
    label: 'SILK & FLUTED GLASS',
    src: '/assets/images/abstract-silk-glass.webp',
    alt: 'Sculptural Mulberry Wine and Antique Ivory silk pallu draped across fluted ribbed glass',
    caption: 'Plinth Study · Pallu & Zari',
  },
  {
    code: '02',
    label: 'HANDLOOM MACRO',
    src: '/assets/images/fabric-macro-silk.webp',
    alt: 'Close-up handloom Mulberry silk slub weave with Burnt Copper zari border',
    caption: 'Macro Study · Warp & Zari',
  },
  {
    code: '03',
    label: 'RISOGRAPH PRINT ARCHIVE',
    src: '/assets/images/risograph-texture.webp',
    alt: 'Editorial risograph print texture in Mulberry Wine, Antique Ivory, and Burnt Copper',
    caption: 'Print Layer · Ordered Bayer',
  },
];

const COLLECTIONS = [
  {
    id: 'bridal',
    index: 'COL // 01',
    title: 'The Bridal Edit',
    subtitle: 'Heirloom Kanjeevarams, hand-beaten zari & ceremonial drapes.',
    to: '/women/Sarees',
    image: '/assets/images/fabric-macro-silk.webp',
    span: 'lg:col-span-7',
    aspect: 'aspect-[16/10] sm:aspect-[16/9]',
    styleClass: 'ld-riso-plate',
  },
  {
    id: 'everyday',
    index: 'COL // 02',
    title: 'Everyday Elegance',
    subtitle: 'Breathable organic cottons, linen weaves & quiet drape fall.',
    to: '/women',
    image: '/assets/images/abstract-silk-glass.webp',
    span: 'lg:col-span-5',
    aspect: 'aspect-[4/3]',
    styleClass: 'ld-card-pleat',
  },
  {
    id: 'festive',
    index: 'COL // 03',
    title: 'Festive Stories',
    subtitle: 'Evening jewel tones, sculpted pleats & luminous border craft.',
    to: '/category/Women',
    image: '/assets/images/abstract-silk-glass.webp',
    span: 'lg:col-span-5',
    aspect: 'aspect-[4/3]',
    styleClass: 'ld-card-pleat',
  },
  {
    id: 'classics',
    index: 'COL // 04',
    title: 'Contemporary Classics',
    subtitle: 'Modern stoles, unisex wraps & architectural tailoring across the house.',
    to: '/unisex',
    image: '/assets/images/fabric-macro-silk.webp',
    span: 'lg:col-span-7',
    aspect: 'aspect-[16/10] sm:aspect-[16/9]',
    styleClass: 'ld-riso-plate',
  },
];

const DRAPE_STYLES = [
  {
    id: 'nivi',
    label: 'Classic Nivi',
    illustration: '/assets/illustrations/drape-nivi.svg',
    origin: 'Andhra & Pan-Indian Atelier',
    pleats: '6–8 Knife Pleats',
    idealFabric: 'Mulberry Silk, Kanjeevaram, Organza',
    duration: '20 min Atelier Session',
    summary:
      'Clean waist tucking, crisp even knife pleats aligned to the ankle hem, and a calibrated diagonal pallu pinning that preserves full zari border visibility.',
  },
  {
    id: 'bengali',
    label: 'Athpourey',
    illustration: '/assets/illustrations/drape-bengali.svg',
    origin: 'Bengal Heritage',
    pleats: '2 Wide Box Pleats',
    idealFabric: 'Tant Cotton, Baluchari, Jamdani, Soft Silk',
    duration: '25 min Atelier Session',
    summary:
      'Architectural broad box pleats wrapping left-to-right with the twin-shoulder pallu sweep designed for festive gatherings, ceremony rituals, and unhurried movement.',
  },
  {
    id: 'dhoti',
    label: 'Belted Dhoti',
    illustration: '/assets/illustrations/drape-dhoti-pleat.svg',
    origin: 'Contemporary Editorial',
    pleats: 'Asymmetric Cascade',
    idealFabric: 'Tissue Silk, Chanderi, Georgette, Linen',
    duration: '30 min Styling Fit',
    summary:
      'Sculptural bifurcated pleats anchored with a minimalist sash belt — pairs a six-yard heirloom textile with trousers or tailored innerwear for gallery openings and receptions.',
  },
  {
    id: 'weave',
    label: 'Warp & Weft',
    illustration: '/assets/illustrations/loom-warp-weft.svg',
    origin: 'Textiles Monograph',
    pleats: 'Tension & Fall Spec',
    idealFabric: 'Taana (Warp) × Baana (Weft)',
    duration: 'Fabric Consultation',
    summary:
      'Every drape behaves differently based on yarn twist and zari density. We match pleat width and pin tension to your saree’s exact warp-weft balance so silk never pulls.',
  },
];

const JOURNAL_ENTRIES = [
  {
    id: 'zari-memory',
    issue: 'JOURNAL // 01',
    title: 'Why Handloom Zari Remembers Every Fold',
    excerpt:
      'When pure silver-copper weft meets hand-spun mulberry silk, creasing becomes an architectural decision rather than an afterthought.',
    readTime: '4 min read',
    image: '/assets/images/fabric-macro-silk.webp',
    body: [
      'A machine-woven synthetic cloth springs back immediately. By contrast, handloom mulberry silk carries quiet structural memory shaped by humidity, yarn twist, and the weight of real metallic zari along its border.',
      'In the LuxeDrape atelier, we steam-set the lower knee fall separately from the shoulder pallu so knife pleats open cleanly with every step without losing their crisp silhouette.',
    ],
  },
  {
    id: 'pleat-architecture',
    issue: 'JOURNAL // 02',
    title: 'Six Yards, Three Architectural Tension Points',
    excerpt:
      'How collar height, waist anchor tension, and pallu length shift a single saree from quiet daytime restraint to evening ceremony.',
    readTime: '5 min read',
    image: '/assets/images/abstract-silk-glass.webp',
    body: [
      'Most saree discomfort comes from locking the waist wrap after pinning the shoulder. Reversing that order lets gravity settle the pleats first.',
      'Whether choosing an austere floating pallu or a wide box-pleated heritage drape, balanced weight distribution allows you to wear a heavy ceremonial Kanjeevaram for eight hours comfortably.',
    ],
  },
];

const EXPERIENCE_PILLARS = [
  {
    code: '01 // BRIDAL CEREMONIES',
    title: 'Long-hour ceremony security without pin strain',
    summary:
      'Micro-steamed patli alignment and concealed vertical anchoring designed for muhurthams, pheras, and family rituals.',
    tag: 'Classic Nivi · Athpourey',
  },
  {
    code: '02 // RECEPTION & EVENING',
    title: 'Fluid open-pallu silhouettes with calibrated movement',
    summary:
      'Calm fitting guidance tailored to satin fall, sheer organza pleats, or belted contemporary drapes under evening light.',
    tag: 'Belted & Architectural Drapes',
  },
  {
    code: '03 // HEIRLOOM & EVERYDAY',
    title: 'Hand-pressed textiles treated with structural care',
    summary:
      'Protective muslin steam prep, transparent fabric specs, and 1-on-1 drape tutorials for first-time or lifelong saree wearers.',
    tag: 'Personal Styling Sessions',
  },
];

const LOOK_HOTSPOTS = [
  { id: 0, label: '01', top: '28%', left: '46%', note: 'Floating shoulder pallu calibrated for open movement.' },
  { id: 1, label: '02', top: '54%', left: '61%', note: 'Burnt copper selvedge weave resting across crisp folds.' },
  { id: 2, label: '03', top: '76%', left: '34%', note: 'Layered silk hem paired with sculptural pleat fall.' },
];

export default function HomePage() {
  const { products, loading, fetchProducts } = useProducts();
  const { addToBag, openBooking } = useAtelier();

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroRevealed, setHeroRevealed] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState(0);
  const [activeDrapeId, setActiveDrapeId] = useState('nivi');
  const [activeArticle, setActiveArticle] = useState(null);

  const heroMediaRef = useRef(null);

  useEffect(() => {
    fetchProducts({ limit: 8 });
    const unsub = subscribeToCatalogUpdates(() => {
      fetchProducts({ limit: 8 });
    });
    const stopSilk = observeSilkReveals();
    const timer = window.setTimeout(() => setHeroRevealed(true), 80);
    return () => {
      unsub();
      stopSilk();
      window.clearTimeout(timer);
    };
  }, [fetchProducts]);

  const activePlate = HERO_PLATES[heroIndex];
  const activeDrape =
    DRAPE_STYLES.find((style) => style.id === activeDrapeId) || DRAPE_STYLES[0];

  const lookItems = products.slice(0, 3);
  const activeLookProduct = lookItems[activeHotspot] || lookItems[0] || null;
  const remainingShowcase = products.slice(0, 4);

  const handleSelectPlate = (nextIdx) => {
    setHeroIndex(nextIdx);
    triggerTrackingPulse(heroMediaRef.current, 380);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#E9DCC5] text-[#211B1B]">
      <SeoHead
        title="Draped in Your Own Story"
        description="Discover selected sarees, textiles, and professional Indian saree draping at LuxeDrape."
        path="/"
        image="/assets/images/abstract-silk-glass.webp"
      />
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* =================================================================
            1. THE OPENING SCENE (Hero — Editorial Asymmetry + Analog Silk)
           ================================================================= */}
        <section
          id="hero"
          className="relative overflow-hidden border-b border-[#211B1B]/12"
        >
          <liquid-glass
            backdrop={activePlate.src}
            dim=".56"
            inner-light=""
            style={{ display: 'block' }}
          >
            {/* Architectural ghost monogram watermark aligned to reference */}
            <MonogramWatermark className="w-[460px] h-[460px] sm:w-[560px] sm:h-[560px] absolute -top-12 right-[12%] opacity-40 pointer-events-none" />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20 lg:py-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left Column: Editorial Typography & Dual Actions */}
                <div className="lg:col-span-6 space-y-7 relative z-10">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      glass=""
                      className="inline-flex items-center px-3 py-1 rounded-full ld-mono text-[11px] uppercase tracking-[0.14em] text-[#FFFCF6]"
                      style={{
                        '--glass-tint': 'rgba(104, 46, 59, 0.38)',
                        '--glass-ior': 1.5,
                        '--glass-frost': 0.14,
                        '--glass-chroma': 0.008,
                      }}
                    >
                      Issue 01 // Analog Silk
                    </span>
                    <span className="ld-type-meta text-[#E2A284] ld-crt-phosphor">
                      Contemporary Indian Draping House
                    </span>
                  </div>

                  <h1 className="ld-type-display-xl text-[#FFFCF6]">
                    Draped in <span className="italic text-[#E9DCC5]">your own</span> story.
                  </h1>

                  <p className="text-lg sm:text-xl text-[#E9DCC5] font-light max-w-xl leading-relaxed">
                    Discover the art of Indian draping. A saree is not just an outfit — it is a woven canvas sculpted by pleat, movement, and intent.
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <Link
                      to="/women"
                      glass=""
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium text-[#FFFCF6]"
                      style={{
                        '--glass-tint': 'rgba(104, 46, 59, 0.48)',
                        '--glass-depth': 1.3,
                        '--glass-dome': 1.15,
                        '--glass-ior': 1.5,
                        '--glass-frost': 0.12,
                        '--glass-pull': 14,
                        '--glass-chroma': 0.008,
                      }}
                    >
                      <span>Explore Collection</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/draping"
                      glass=""
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium text-[#FFFCF6]"
                      style={{
                        '--glass-tint': 'rgba(233, 220, 197, 0.16)',
                        '--glass-ior': 1.5,
                        '--glass-frost': 0.14,
                        '--glass-pull': 12,
                      }}
                    >
                      <span>Discover Draping</span>
                    </Link>
                  </div>

                  {/* Reference-aligned Minimal Slide Index (`01 ———— 03`) */}
                  <div className="pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="ld-mono text-xs font-semibold text-[#FFFCF6]">
                        {activePlate.code}
                      </span>
                      <span className="w-20 h-px bg-white/35 inline-block" aria-hidden="true" />
                      <span className="ld-mono text-xs text-[#E9DCC5]/70">03</span>
                    </div>

                    <div className="flex items-center gap-1.5" role="group" aria-label="Hero study plates">
                      {HERO_PLATES.map((plate, idx) => (
                        <button
                          key={plate.code}
                          type="button"
                          glass=""
                          onClick={() => handleSelectPlate(idx)}
                          className="min-h-[36px] px-3 rounded-lg ld-mono text-[11px] cursor-pointer text-[#FFFCF6]"
                          style={{
                            '--glass-tint':
                              heroIndex === idx
                                ? 'rgba(104, 46, 59, 0.5)'
                                : 'rgba(255, 252, 246, 0.08)',
                            '--glass-ior': 1.5,
                            '--glass-frost': 0.12,
                          }}
                        >
                          {plate.code}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: CRT + Silk Framed Campaign Plate */}
                <div className="lg:col-span-6 relative">
                  <div
                    ref={heroMediaRef}
                    className="ld-crt-tracking relative max-w-xl mx-auto"
                  >
                    <div className="ld-crt-tracking__media">
                      <CampaignFrame
                        src={activePlate.src}
                        alt={activePlate.alt}
                        variant={heroIndex === 2 ? 'riso' : 'crt'}
                        scanlines
                        chromatic
                        curvature
                        priority
                        aspectClass="aspect-[3/4] sm:aspect-[4/3] ld-silk-mask"
                        className="bg-[#211B1B]"
                      >
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#211B1B]/55 via-transparent to-transparent pointer-events-none"
                        />
                        <div
                          glass=""
                          className="absolute bottom-4 left-4 right-4 rounded-xl px-4 py-3 flex items-end justify-between gap-3 z-10"
                          style={{
                            '--glass-tint': 'rgba(33, 27, 27, 0.35)',
                            '--glass-ior': 1.5,
                            '--glass-frost': 0.16,
                            '--glass-chroma': 0.008,
                          }}
                        >
                          <div>
                            <p className="ld-mono text-[10px] tracking-[0.14em] uppercase text-[#E2A284] ld-crt-phosphor">
                              {activePlate.label}
                            </p>
                            <p className="ld-display italic text-xl text-[#FFFCF6]">
                              {activePlate.caption}
                            </p>
                          </div>
                          <span className="ld-mono text-[10px] px-2.5 py-1 rounded-[4px] bg-[#211B1B]/80 border border-[#E9DCC5]/25 text-[#E9DCC5]">
                            CH // {activePlate.code}
                          </span>
                        </div>
                      </CampaignFrame>
                    </div>
                  </div>

                  {/* Subtle silk curtain trigger marker */}
                  <span className="sr-only">{heroRevealed ? 'Hero loaded' : 'Revealing'}</span>
                </div>
              </div>
            </div>
          </liquid-glass>
        </section>

        {/* =================================================================
            2. THE COLLECTIONS (Asymmetric Editorial Grid)
           ================================================================= */}
        <section id="collections" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-6 border-b border-[#211B1B]/14">
            <div className="space-y-2 max-w-xl">
              <p className="ld-type-meta text-[#8E4322]">The Fabric &amp; The Occasion</p>
              <h2 className="ld-type-display-lg text-[#682E3B]">
                Selected <span className="italic text-[#211B1B]">Collections</span>
              </h2>
            </div>
            <p className="text-sm text-[#645B51] max-w-md leading-relaxed">
              From handwoven heirloom sarees to everyday cottons and companion menswear — composed across asymmetric editorial folios.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {COLLECTIONS.map((col, idx) => (
              <Link
                key={col.id}
                to={col.to}
                className={`${col.span} group block`}
              >
                <article
                  className={`ld-tactile-card ${col.styleClass} h-full flex flex-col justify-between bg-[#FFFCF6] ${
                    idx % 2 === 1 ? 'lg:mt-6' : ''
                  }`}
                >
                  <div className={`relative overflow-hidden ${col.aspect} ld-silk-satin`}>
                    <img
                      src={col.image}
                      alt={col.title}
                      loading="lazy"
                      className="w-full h-full object-cover  transition-transform duration-500 ease-out"
                    />
                    <div className="absolute top-3.5 left-3.5 z-10">
                      <span className="ld-woven-badge">{col.index}</span>
                    </div>
                  </div>
                  <div className="p-6 flex items-end justify-between gap-4">
                    <div className="space-y-1.5">
                      <h3 className="ld-display text-2xl sm:text-3xl text-[#211B1B] group-hover:text-[#682E3B] transition-colors">
                        {col.title}
                      </h3>
                      <p className="text-sm text-[#645B51] max-w-md">{col.subtitle}</p>
                    </div>
                    <span className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#682E3B]/25 text-[#682E3B] group-hover:bg-[#682E3B] group-hover:text-[#FFFCF6] transition-colors shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </section>

        {/* =================================================================
            3. THE ART OF DRAPING (Dark Ink Storytelling Band)
           ================================================================= */}
        <section
          id="draping"
          data-surface="dark"
          className="relative overflow-hidden bg-[#211B1B] text-[#FFFCF6] border-y border-[#E9DCC5]/15"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 ld-silk-pleats opacity-35 pointer-events-none"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <span className="ld-woven-badge ld-woven-badge--copper">
                  Pillar 02 // The Art
                </span>
                <h2 className="ld-type-display-xl text-[#E9DCC5]">
                  More than a drape, <span className="italic text-[#FFFCF6]">an expression</span>
                </h2>
                <p className="text-base sm:text-lg text-[#CFC5B7] max-w-2xl leading-relaxed">
                  The way a saree is selected, pleated, pressed, and pinned alters how it moves with your body. Our draping stylists tailor every fold for endurance, posture, and unhurried ease.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                  {[
                    { code: '01', name: 'Selection', text: 'Match weave weight & border scale to your silhouette.' },
                    { code: '02', name: 'Pleat Craft', text: 'Micro-steamed patli folds balanced to hem height.' },
                    { code: '03', name: 'Pallu Poise', text: 'Pin-invisible shoulder drape ready for 10+ hours.' },
                  ].map((step) => (
                    <div
                      key={step.code}
                      className="p-4 rounded-[8px] bg-[#2C2424] border border-[#E9DCC5]/14 space-y-1.5"
                    >
                      <span className="ld-mono text-xs text-[#E2A284]">{step.code}</span>
                      <h3 className="ld-display text-xl text-[#FFFCF6]">{step.name}</h3>
                      <p className="text-xs text-[#CFC5B7] leading-relaxed">{step.text}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-4">
                  <Link to="/draping" className="ld-btn ld-btn--secondary">
                    Explore Services
                  </Link>
                  <Link
                    to="/draping?service=bridal-draping"
                    className="ld-btn ld-btn--accent"
                  >
                    <Calendar className="w-4 h-4 inline mr-1.5" />
                    Book an Appointment
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <CampaignFrame
                  src="/assets/images/fabric-macro-silk.webp"
                  alt="Artisan silk weave folds prepared for custom pleating"
                  variant="crt"
                  scanlines
                  chromatic
                  aspectClass="aspect-[4/5]"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#211B1B]/65 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-5 left-5 right-5 z-10">
                    <p className="ld-mono text-[11px] tracking-normal text-[#E2A284]">
                      Studio Consultation
                    </p>
                    <p className="ld-display text-2xl text-[#FFFCF6] mt-1">
                      Bridal · Sangeet · Editorial Pre-Pleating
                    </p>
                  </div>
                </CampaignFrame>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            4. SHOP THE LOOK (Hotspots Connected to Live /api/products Data)
           ================================================================= */}
        <section id="shop-the-look" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2">
              <p className="ld-type-meta text-[#8E4322]">Campaign to Archive // Shop the Look</p>
              <h2 className="ld-type-display-lg text-[#682E3B]">
                Inspect Every <span className="italic text-[#211B1B]">Draped Detail</span>
              </h2>
            </div>
            <Link to="/women" className="ld-btn ld-btn--outline text-xs">
              View Full Archive <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Campaign Image with Interactive Hotspots */}
            <div className="lg:col-span-7 relative rounded-[12px] overflow-hidden border border-[#211B1B]/16 shadow-[var(--shadow-fabric)] bg-[#211B1B]">
              <img
                src="/assets/images/abstract-silk-glass.webp"
                alt="Editorial still life with interactive garment hotspots"
                className="w-full aspect-[4/3] object-cover"
              />
              {LOOK_HOTSPOTS.map((pin, idx) => {
                const isSelected = activeHotspot === idx;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setActiveHotspot(idx)}
                    aria-label={`Select look detail ${pin.label}: ${pin.note}`}
                    aria-pressed={isSelected}
                    style={{ top: pin.top, left: pin.left }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-full ld-mono text-xs font-semibold flex items-center justify-center border-2 transition-transform cursor-pointer ${
                      isSelected
                        ? 'bg-[#682E3B] text-[#FFFCF6] border-[#FFFCF6] scale-110 shadow-lg'
                        : 'bg-[#FFFCF6]/92 text-[#211B1B] border-[#682E3B] '
                    }`}
                  >
                    {pin.label}
                  </button>
                );
              })}
            </div>

            {/* Active Hotspot Product & Styling Card */}
            <div className="lg:col-span-5 space-y-5">
              <div className="ld-tactile-card p-6 bg-[#FFFCF6] space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <WovenBadge tone="copper">
                    Hotspot {LOOK_HOTSPOTS[activeHotspot]?.label}
                  </WovenBadge>
                  <SilkTooltip content="Styling pairing note tailored to this fold and border.">
                    <span className="ld-mono text-[11px] text-[#682E3B] underline decoration-dotted">
                      Styling Note
                    </span>
                  </SilkTooltip>
                </div>

                <p className="text-xs text-[#645B51] italic">
                  {LOOK_HOTSPOTS[activeHotspot]?.note}
                </p>

                {loading ? (
                  <SkeletonCard />
                ) : activeLookProduct ? (
                  <div className="space-y-4">
                    <div className="flex gap-4 items-center">
                      <Link
                        to={`/product/${activeLookProduct._id}`}
                        className="w-24 h-28 rounded-[8px] overflow-hidden bg-[#E9DCC5] border border-[#211B1B]/12 shrink-0 flex items-center justify-center"
                      >
                        {activeLookProduct.image_path ? (
                          <img
                            src={activeLookProduct.image_path}
                            alt={activeLookProduct.product_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src="/assets/brand/logo-symbol.svg"
                            alt=""
                            className="w-10 h-10"
                          />
                        )}
                      </Link>
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="ld-type-meta text-[#8E4322]">
                          {activeLookProduct.category} · {activeLookProduct.sub_category}
                        </p>
                        <h3 className="ld-display text-2xl text-[#211B1B] leading-tight">
                          {activeLookProduct.product_name}
                        </h3>
                        <p className="ld-type-price text-lg font-semibold text-[#682E3B]">
                          {formatINR(activeLookProduct.price)}
                        </p>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-[6px] bg-[#E9DCC5]/50 border border-[#211B1B]/10 text-xs text-[#211B1B] space-y-1">
                      <p className="ld-mono tracking-normal text-[10px] text-[#8E4322]">
                        Matching Styling Pairing
                      </p>
                      <p className="text-[#645B51]">
                        Pair with an ivory raw-silk tailored blouse and Nivi shoulder pin setting for structured celebration wear.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <SilkButton
                        onClick={() => addToBag(activeLookProduct)}
                        className="flex-1"
                      >
                        <ShoppingBag className="w-4 h-4 inline mr-1.5" />
                        Add to Bag
                      </SilkButton>
                      <Link
                        to={`/product/${activeLookProduct._id}`}
                        className="ld-btn ld-btn--secondary"
                      >
                        View Piece
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="py-6 space-y-3 text-sm text-[#645B51]">
                    <p>
                      Live catalog products from MongoDB appear here once published in the Atelier Admin Studio.
                    </p>
                    <Link to="/women" className="ld-btn ld-btn--secondary text-xs">
                      Open Catalog View
                    </Link>
                  </div>
                )}

                <div className="pt-4 border-t border-[#211B1B]/10 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#645B51]">Need custom pleating for this look?</span>
                  <button
                    type="button"
                    onClick={() => openBooking('Custom Look Draping Session')}
                    className="ld-mono text-xs font-semibold text-[#682E3B] underline hover:text-[#8E4322] cursor-pointer min-h-[44px]"
                  >
                    Book Draping
                  </button>
                </div>
              </div>

              {/* Related Live Pieces Switcher */}
              {lookItems.length > 1 ? (
                <div className="grid grid-cols-3 gap-2.5">
                  {lookItems.map((item, idx) => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => setActiveHotspot(idx)}
                      className={`p-2.5 rounded-[8px] border text-left transition-colors cursor-pointer ${
                        activeHotspot === idx
                          ? 'bg-[#682E3B] text-[#FFFCF6] border-[#682E3B]'
                          : 'bg-[#FFFCF6] text-[#211B1B] border-[#211B1B]/12 hover:border-[#682E3B]/45'
                      }`}
                    >
                      <span className="ld-mono text-[10px] block opacity-80">
                        0{idx + 1}
                      </span>
                      <span className="text-xs font-medium line-clamp-1 block">
                        {item.product_name}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {/* Selected Live Catalog Strip */}
          {remainingShowcase.length > 0 ? (
            <div className="mt-14 pt-10 border-t border-[#211B1B]/12">
              <div className="flex items-center justify-between mb-6">
                <h3 className="ld-display text-2xl text-[#682E3B]">
                  From the Live Archive
                </h3>
                <Link to="/women" className="ld-mono text-xs text-[#8E4322] hover:underline">
                  See all pieces &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {remainingShowcase.map((item) => (
                  <div key={item._id} className="ld-tactile-card p-3.5 bg-[#FFFCF6] flex items-center gap-3.5">
                    <Link
                      to={`/product/${item._id}`}
                      className="w-16 h-20 rounded-[6px] overflow-hidden bg-[#E9DCC5] shrink-0 flex items-center justify-center"
                    >
                      {item.image_path ? (
                        <img src={item.image_path} alt={item.product_name} className="w-full h-full object-cover" />
                      ) : (
                        <img src="/assets/brand/logo-symbol.svg" alt="" className="w-6 h-6" />
                      )}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/product/${item._id}`}
                        className="text-sm font-medium text-[#211B1B] hover:text-[#682E3B] line-clamp-1 block"
                      >
                        {item.product_name}
                      </Link>
                      <p className="ld-type-price text-xs font-semibold text-[#682E3B] mt-0.5">
                        {formatINR(item.price)}
                      </p>
                      <button
                        type="button"
                        onClick={() => addToBag(item)}
                        className="mt-1.5 ld-mono text-[10px] tracking-normal text-[#8E4322] hover:underline cursor-pointer"
                      >
                        + Add to Bag
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        {/* =================================================================
            5. THE DRAPE LIBRARY (Interactive Archive with Part 4 Vectors)
           ================================================================= */}
        <section
          id="drape-library"
          className="bg-[#F4EDE0] border-y border-[#211B1B]/12 py-16 sm:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="space-y-2">
                <p className="ld-type-meta text-[#8E4322]">The Drape Library</p>
                <h2 className="ld-type-display-lg text-[#682E3B]">
                  A Living Study of <span className="italic text-[#211B1B]">Pleats &amp; Tension</span>
                </h2>
              </div>
              <SilkTabs
                tabs={DRAPE_STYLES.map((d) => ({ id: d.id, label: d.label }))}
                activeId={activeDrapeId}
                onChange={setActiveDrapeId}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[16px] p-6 sm:p-10 shadow-[var(--shadow-fabric)]">
              <div className="lg:col-span-5 flex items-center justify-center bg-[#E9DCC5]/45 rounded-[12px] p-6 border border-[#211B1B]/10">
                <motion.img
                  key={activeDrape.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28 }}
                  src={activeDrape.illustration}
                  alt={`${activeDrape.label} draping vector diagram`}
                  className="max-h-72 w-auto"
                />
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <WovenBadge tone="ivory">{activeDrape.origin}</WovenBadge>
                  <span className="ld-mono text-xs text-[#8E4322]">{activeDrape.duration}</span>
                </div>

                <h3 className="ld-type-display-md text-[#682E3B]">
                  {activeDrape.label} Architecture
                </h3>

                <p className="text-base text-[#211B1B] leading-relaxed max-w-2xl">
                  {activeDrape.summary}
                </p>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#211B1B]/10">
                  <div>
                    <dt className="ld-mono text-[11px] tracking-normal text-[#645B51]">
                      Pleat Geometry
                    </dt>
                    <dd className="text-sm font-semibold text-[#211B1B] mt-0.5">
                      {activeDrape.pleats}
                    </dd>
                  </div>
                  <div>
                    <dt className="ld-mono text-[11px] tracking-normal text-[#645B51]">
                      Recommended Textiles
                    </dt>
                    <dd className="text-sm font-semibold text-[#211B1B] mt-0.5">
                      {activeDrape.idealFabric}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-3 pt-2">
                  <SilkButton
                    onClick={() => openBooking(`${activeDrape.label} Draping Session`)}
                  >
                    Request This Drape
                  </SilkButton>
                  <Link to="/women/Sarees" className="ld-btn ld-btn--outline">
                    Shop Compatible Sarees
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            6. STORIES IN FABRIC (Journal with Risograph & Ordered Dither)
           ================================================================= */}
        <section id="journal" className="relative overflow-hidden py-16 sm:py-20">
          <img
            src="/assets/images/risograph-texture.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="space-y-2">
                <p className="ld-type-meta text-[#8E4322]">Editorial Monograph</p>
                <h2 className="ld-type-display-lg text-[#682E3B]">
                  Stories in <span className="italic text-[#211B1B]">Fabric</span>
                </h2>
              </div>
              <Link to="/journal" className="ld-btn ld-btn--outline text-xs">
                All Journal Essays <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {JOURNAL_ENTRIES.map((entry, idx) => {
                const slug =
                  entry.id === 'zari-memory'
                    ? 'why-handloom-zari-remembers-every-fold'
                    : 'six-yards-three-architectural-tension-points';
                return (
                <article
                  key={entry.id}
                  className={`${
                    idx === 0 ? 'lg:col-span-7' : 'lg:col-span-5'
                  } ld-riso-plate p-6 sm:p-8 rounded-[12px] flex flex-col justify-between gap-6`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                    <div className="sm:col-span-5 rounded-[8px] overflow-hidden border border-[#211B1B]/15 bg-[#E9DCC5] ld-print-halftone">
                      <BayerDitherCanvas
                        src={entry.image}
                        alt={entry.title}
                        maxWidth={340}
                        tone={idx === 0 ? 'mulberry' : 'copper'}
                      />
                    </div>
                    <div className="sm:col-span-7 space-y-3">
                      <div className="flex items-center justify-between ld-mono text-[11px] text-[#8E4322]">
                        <span>{entry.issue}</span>
                        <span>{entry.readTime}</span>
                      </div>
                      <h3 className="ld-display text-2xl sm:text-3xl text-[#211B1B] leading-tight">
                        {entry.title}
                      </h3>
                      <p className="text-sm text-[#645B51] leading-relaxed">
                        {entry.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#211B1B]/10 flex items-center justify-between">
                    <span className="ld-mono text-[11px] tracking-normal text-[#645B51]">
                      LuxeDrape Print Folio
                    </span>
                    <Link
                      to={`/journal/${slug}`}
                      className="ld-btn ld-btn--secondary text-xs"
                    >
                      <Bookmark className="w-3.5 h-3.5 inline mr-1.5" />
                      Read Essay
                    </Link>
                  </div>
                </article>
              );
              })}
            </div>
          </div>
        </section>

        {/* =================================================================
            7. WORN WITH LOVE (Honest Occasion & Experience Commitments)
           ================================================================= */}
        <section className="bg-[#FFFCF6] border-t border-[#211B1B]/12 py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
              <p className="ld-type-meta text-[#8E4322]">The Occasion // Worn with Care</p>
              <h2 className="ld-type-display-lg text-[#682E3B]">
                Crafted for <span className="italic text-[#211B1B]">Every Moment</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-[#211B1B]/12">
              {EXPERIENCE_PILLARS.map((pillar) => (
                <article
                  key={pillar.code}
                  className="pt-6 md:pt-0 md:px-6 first:md:pl-0 last:md:pr-0 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-3">
                    <span className="ld-mono text-[11px] text-[#8E4322] block">{pillar.code}</span>
                    <h3 className="ld-display italic text-2xl text-[#211B1B] leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#645B51] leading-relaxed">{pillar.summary}</p>
                  </div>
                  <footer className="pt-4 ld-selvedge-rule flex items-center justify-between gap-2">
                    <span className="ld-woven-badge">{pillar.tag}</span>
                    <Link to="/draping" className="ld-mono text-[11px] text-[#682E3B] hover:underline">
                      Book Fit &rarr;
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            8. THE FINAL SCENE (Mulberry Satin + Burnt Copper CTA)
           ================================================================= */}
        <section
          data-surface="mulberry"
          className="relative overflow-hidden bg-[#682E3B] text-[#FFFCF6] py-16 sm:py-20"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 ld-silk-pleats opacity-25 pointer-events-none"
          />

          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-8">
            <div className="inline-flex items-center gap-2 ld-mono text-xs tracking-normal text-[#E2A284]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Atelier Closing Note</span>
            </div>

            <h2 className="ld-type-display-xl text-[#FFFCF6]">
              Your story deserves a <span className="italic text-[#E9DCC5]">beautiful drape</span>
            </h2>

            <p className="text-base sm:text-lg text-[#E3D6C3] max-w-xl mx-auto leading-relaxed">
              Explore live handloom weaves or reserve an in-studio consultation to select, pleat, and style your next heirloom saree.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link to="/women" className="ld-btn ld-btn--secondary">
                Shop Now <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/draping"
                className="ld-btn ld-btn--accent"
              >
                Book Your Drape
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Journal Reader Modal */}
      <SilkModal
        open={Boolean(activeArticle)}
        onClose={() => setActiveArticle(null)}
        eyebrow={activeArticle?.issue}
        title={activeArticle?.title}
        maxWidth="max-w-2xl"
      >
        {activeArticle ? (
          <div className="space-y-4">
            <img
              src={activeArticle.image}
              alt={activeArticle.title}
              className="w-full h-56 object-cover rounded-[8px] border border-[#211B1B]/12"
            />
            {activeArticle.body.map((paragraph, i) => (
              <p key={i} className="text-sm sm:text-base text-[#211B1B] leading-relaxed">
                {paragraph}
              </p>
            ))}
            <div className="pt-3 flex justify-end">
              <Link
                to="/women/Sarees"
                onClick={() => setActiveArticle(null)}
                className="ld-btn ld-btn--primary text-xs"
              >
                Explore Sarees <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : null}
      </SilkModal>
    </div>
  );
}
