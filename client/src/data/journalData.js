/**
 * Editable LuxeDrape Journal Content Structure (Part 9)
 * Note: Content adheres strictly to factual garment mechanics, styling methods,
 * and studio observations — zero fabricated artisan partnerships or unverified origin claims.
 */

export const JOURNAL_CATEGORIES = [
  'All',
  'Textile Stories',
  'Draping Guides',
  'Style Notes',
  'Bridal Stories',
  'Behind the Craft',
  'Fashion Editorials',
];

export const JOURNAL_ARTICLES = [
  {
    slug: 'why-handloom-zari-remembers-every-fold',
    category: 'Textile Stories',
    issueCode: 'VOL 01 // TEXTILE',
    title: 'Why Handloom Zari Remembers Every Fold',
    subtitle: 'Understanding yarn memory, weft weight, and why steam-setting respects silk structure.',
    authorRole: 'LuxeDrape Textile Desk',
    readTime: '4 min read',
    publishedLabel: 'Atelier Archive Note',
    heroImage: '/assets/images/fabric-macro-silk.webp',
    ditherTone: 'mulberry',
    illustration: '/assets/illustrations/loom-warp-weft.svg',
    copperAnnotation: 'NOTE 01 — Warp tension sets the drape rhythm long before a single pleat is pinned.',
    excerpt:
      'When fine metallic zari weft meets lustrous silk warp, folding stops behaving like simple creasing and becomes an architectural decision.',
    sections: [
      {
        heading: 'Fabric Memory Is Structural, Not Decorative',
        paragraphs: [
          'Every woven textile responds differently to gravity. Lighter organza and chiffons suspend effortlessly in motion, while denser silk sarees carry deliberate weight along the border and pallu.',
          'Rather than forcing thick fabrics into narrow synthetic pins, matching pleat width to weave density allows the fabric to hold clean vertical columns throughout hours of wear.',
        ],
        pullQuote: 'A drape feels lighter on the body when gravity works with the border weight instead of fighting it.',
      },
      {
        heading: 'Steam Calibration Before the Shoulder Pin',
        paragraphs: [
          'Pressing pleats lightly along the grain line softens sharp corners without flattening the natural lustre of silk yarn. Separating lower knee pleats from the shoulder fall keeps your stride uninhibited while the upper border stays composed.',
        ],
      },
    ],
  },
  {
    slug: 'six-yards-three-architectural-tension-points',
    category: 'Draping Guides',
    issueCode: 'VOL 02 // DRAPE GUIDE',
    title: 'Six Yards, Three Architectural Tension Points',
    subtitle: 'Reverse-engineering why well-draped pleats stay secure through movement and seating.',
    authorRole: 'LuxeDrape Draping Studio',
    readTime: '5 min read',
    publishedLabel: 'Studio Method',
    heroImage: '/assets/images/abstract-silk-glass.webp',
    ditherTone: 'copper',
    illustration: '/assets/illustrations/drape-nivi.svg',
    copperAnnotation: 'NOTE 02 — Anchor the waist tuck after gravity has already settled the lower patli.',
    excerpt:
      'Most saree discomfort traces back to locking the waist wrap too early. Adjusting three simple anchor points transforms stiffness into fluidity.',
    sections: [
      {
        heading: '1. The Base Hem & First Turn',
        paragraphs: [
          'An even floor clearance prevents heel catching later in the evening. Setting the first tuck slightly snugger on the right hip creates the counterbalance required for sweeping shoulder folds.',
        ],
      },
      {
        heading: '2. Patli Spacing & Knee Release',
        paragraphs: [
          'Stacking six to eight crisp pleats with a half-centimetre stagger ensures the innermost edge never peeks out unexpectedly when you climb stairs or sit down.',
        ],
        pullQuote: 'Good pleating disappears completely from the wearer’s mind after the first ten minutes.',
      },
      {
        heading: '3. Calibrating Pallu Weight',
        paragraphs: [
          'Whether worn floating over the forearm or gathered cleanly onto the shoulder, concealing a single vertical anchor along the inner border line protects delicate embroidery and keeps the neckline clear.',
        ],
      },
    ],
  },
  {
    slug: 'modern-proportions-blouse-and-belt-notes',
    category: 'Style Notes',
    issueCode: 'VOL 03 // STYLING',
    title: 'Modern Proportions: Necklines, Sleeves & Minimal Belts',
    subtitle: 'How one subtle blouse silhouette shifts a heritage weave from ceremony to gallery evening.',
    authorRole: 'LuxeDrape Styling Desk',
    readTime: '3 min read',
    publishedLabel: 'Styling Brief',
    heroImage: '/assets/images/abstract-silk-glass.webp',
    ditherTone: 'ink',
    illustration: '/assets/illustrations/drape-dhoti-pleat.svg',
    copperAnnotation: 'NOTE 03 — Contrast a rich hand-bordered pallu with an unadorned monochrome blouse.',
    excerpt:
      'Removing ornamental clutter around the collarbone gives woven zari, slub texture, and colour saturation space to command the room.',
    sections: [
      {
        heading: 'Let the Border Lead the Frame',
        paragraphs: [
          'When a saree already features intricate border geometry, high jewel necklines or clean square cuts in unembellished silk keep visual balance steady.',
        ],
      },
      {
        heading: 'When to Use a Minimal Belt',
        paragraphs: [
          'For sheer tissues, flowy chiffons, and belted contemporary drapes, a slim cloth-matched sash secures an open pallu gracefully without introducing heavy metallic distraction.',
        ],
      },
    ],
  },
  {
    slug: 'dressing-without-fatigue-bridal-morning-notes',
    category: 'Bridal Stories',
    issueCode: 'VOL 04 // BRIDAL',
    title: 'Dressing Without Fatigue on Wedding Mornings',
    subtitle: 'Quiet pacing, pre-pleated prep, and breathable layering for long ceremonial hours.',
    authorRole: 'LuxeDrape Bridal Desk',
    readTime: '4 min read',
    publishedLabel: 'Bridal Advisory',
    heroImage: '/assets/images/fabric-macro-silk.webp',
    ditherTone: 'mulberry',
    illustration: '/assets/illustrations/drape-bengali.svg',
    copperAnnotation: 'NOTE 04 — Pre-steaming one day earlier cuts wedding-morning dressing time in half.',
    excerpt:
      'Bridal draping should leave you unhurried and grounded before photography begins — never tangled in frantic last-minute safety pins.',
    sections: [
      {
        heading: 'Why Pre-Steaming Matters the Day Before',
        paragraphs: [
          'Setting the primary knife pleats ahead of time removes wedding-morning rush and lets fabric fibers rest smoothly overnight on broad padded hangers.',
        ],
        pullQuote: 'The finest bridal drape is one that lets you move naturally, greet loved ones, and forget the pins.',
      },
    ],
  },
  {
    slug: 'anatomy-of-a-clean-selvedge-fold',
    category: 'Behind the Craft',
    issueCode: 'VOL 05 // STUDIO',
    title: 'Anatomy of an Atelier Steaming Table',
    subtitle: 'Inside the quiet prep rituals: reverse pressing, muslin barriers, and border inspection.',
    authorRole: 'LuxeDrape Atelier',
    readTime: '3 min read',
    publishedLabel: 'Atelier Process',
    heroImage: '/assets/images/fabric-macro-silk.webp',
    ditherTone: 'copper',
    illustration: '/assets/illustrations/loom-warp-weft.svg',
    copperAnnotation: 'NOTE 05 — Direct iron plates never touch metallic zari threads in the studio.',
    excerpt:
      'Preserving crisp weave definition requires indirect heat, damp cotton pressing cloths, and patience along every fold edge.',
    sections: [
      {
        heading: 'Indirect Steam Over Hard Creasing',
        paragraphs: [
          'High dry heat flattens silk bounce and dulls metallic threads. Working through an unbleached cotton cloth keeps folds architectural while leaving yarn texture rounded and alive.',
        ],
      },
    ],
  },
  {
    slug: 'analog-silk-dialogue-of-light-and-weave',
    category: 'Fashion Editorials',
    issueCode: 'VOL 06 // EDITORIAL',
    title: 'Analog Silk: A Dialogue Between Drape & Glass',
    subtitle: 'Visual notes behind LuxeDrape’s editorial campaign pairing woven silk with fluted optics.',
    authorRole: 'LuxeDrape Art Direction',
    readTime: '3 min read',
    publishedLabel: 'Visual Essay',
    heroImage: '/assets/images/abstract-silk-glass.webp',
    ditherTone: 'ink',
    illustration: '/assets/illustrations/drape-nivi.svg',
    copperAnnotation: 'NOTE 06 — Refracted verticals mirror stacked knife pleats along the ankle hem.',
    excerpt:
      'Why fluted cast glass, antique ivory grounds, and subdued copper ink reveal saree fluidity better than ornate gold frames.',
    sections: [
      {
        heading: 'Stripping Away Marketplace Noise',
        paragraphs: [
          'When we remove busy badges and saturated banners around a draped textile, eye attention settles immediately on satin sheen, border scale, and natural movement.',
        ],
      },
    ],
  },
];
