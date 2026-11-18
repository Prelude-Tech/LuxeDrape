'use strict';

const DRAPING_SERVICES = [
  {
    id: 'bridal-draping',
    name: 'Bridal Draping',
    tag: 'Signature Ceremony',
    price: 4500,
    durationMinutes: 90,
    inclusions: [
      'Pre-pleating steam press & calibrated waist-to-hem alignment',
      'Concealed micro-pin lock rated for 10+ hours of ceremony wear',
      'Veil, oddhani & jewelry balance check',
      'On-demand emergency pin kit included',
    ],
    occasions: ['Muhurtham / Wedding Ceremony', 'Pheras', 'Engagement'],
    description: 'Wedding-day professional saree styling engineered for lightness, poised posture, and photographic drape fall.',
  },
  {
    id: 'reception-draping',
    name: 'Reception Draping',
    tag: 'Evening Statement',
    price: 3500,
    durationMinutes: 60,
    inclusions: [
      'Sculpted asymmetrical or open-pallu architectural setting',
      'Silk & metallic border fall sculpting under evening lighting',
      'Movement & dance mobility test before sign-off',
    ],
    occasions: ['Reception Evening', 'Cocktail & Sangeet', 'Gala Dinner'],
    description: 'Contemporary statement styling calibrated for evening silhouettes, flowing pallus, and effortless movement.',
  },
  {
    id: 'traditional-draping',
    name: 'Traditional Draping',
    tag: 'Regional Heritage',
    price: 2500,
    durationMinutes: 60,
    inclusions: [
      'Choice of Classic Nivi, Athpourey (Bengali), Nauvari, or Madisar',
      'Heritage border prominence & crisp box or knife pleating',
      'Self-maintenance brief before departure',
    ],
    occasions: ['Puja & Ritual', 'Family Celebration', 'Temple Wedding', 'Cultural Event'],
    description: 'Classic and regional draping styles executed with archival accuracy across silk, cotton, and handloom weaves.',
  },
  {
    id: 'contemporary-draping',
    name: 'Contemporary Draping',
    tag: 'Editorial Craft',
    price: 3000,
    durationMinutes: 60,
    inclusions: [
      'Belted dhoti, pant-drape, cape-pallu, or double-saree layering',
      'Blouse neckline & belt placement harmonizing',
      'Lightweight fold structuring without bulk',
    ],
    occasions: ['Gallery Opening', 'Mehendi', 'Cocktail Night', 'Editorial Portrait'],
    description: 'Experimental and modern draping reimagining six yards with sculptural lines and clean negative space.',
  },
  {
    id: 'event-draping',
    name: 'Event Draping',
    tag: 'Celebrations',
    price: 2200,
    durationMinutes: 45,
    inclusions: [
      'Fast crisp pleating and secure shoulder pinning',
      'Wrinkle check & steam refresh of pallu fall',
      'Ready-to-wear timing in under 45 minutes',
    ],
    occasions: ['Festive Gathering', 'Wedding Guest', 'Corporate Celebration', 'Milestone Dinner'],
    description: 'Poised saree dressing for parties, festivals, and celebrations with dependable comfort all evening.',
  },
  {
    id: 'personal-styling',
    name: 'Personal Styling',
    tag: 'Atelier Advisory',
    price: 1800,
    durationMinutes: 45,
    inclusions: [
      '1-on-1 textile, colour-tone, and weave weight pairing',
      'Hands-on tutorial practicing waist tuck & knife pleat symmetry',
      'Blouse cut, petticoat flare & accessory pairing dossier',
    ],
    occasions: ['Wardrobe Curation', 'Pre-Wedding Trousseau', 'First-Time Saree Wearer'],
    description: 'Individual styling and draping consultation empowering you to choose, pleat, and wear sarees confidently.',
  },
];

const TIME_SLOTS = [
  '10:00 AM',
  '11:30 AM',
  '01:30 PM',
  '03:00 PM',
  '04:30 PM',
  '06:00 PM',
];

const POLICIES = {
  rescheduling: 'Complimentary one-time rescheduling up to 12 hours before your scheduled slot, subject to calendar availability.',
  cancellation: 'Cancel freely up to 24 hours ahead. Same-day cancellations or missed slots waive studio reservation priority.',
  studioAddress: 'LuxeDrape Atelier Studio — 14 Khader Nawaz Khan Road, Nungambakkam, Chennai 600006',
  onLocationNote: 'On-location draping available across city limits; travel details confirmed upon address review.',
};

module.exports = {
  DRAPING_SERVICES,
  TIME_SLOTS,
  POLICIES,
};

