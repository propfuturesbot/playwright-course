// Store details of the 24 seeded products, by SKU. Part of the seed: fixed values, never random.
// Ids, names, prices and stock stay in the products table (seed.ts); this adds what the storefront shows.
// All text is invented and describes no real brand.

export interface StoreDetails {
  description: string;
  /** One decimal, 3.6 to 4.9. */
  rating: number;
  reviewCount: number;
}

export const CATEGORY_DETAILS: Record<string, { slug: string; description: string }> = {
  'Office supplies': {
    slug: 'office-supplies',
    description: 'Notebooks, pens and paper that a team gets through every week.',
  },
  Furniture: {
    slug: 'furniture',
    description: 'Desks, chairs and storage built for a full working day.',
  },
  Electronics: {
    slug: 'electronics',
    description: 'Keyboards, screens and the small adapters that hold a desk together.',
  },
  Software: {
    slug: 'software',
    description: 'Licences and seats for the tools a small team runs on.',
  },
};

export const STORE_DETAILS: Record<string, StoreDetails> = {
  'OFF-001': {
    description: 'A5 hardcover notebook with 192 dotted pages, a ribbon marker and an elastic closure.',
    rating: 4.6,
    reviewCount: 214,
  },
  'OFF-002': {
    description: 'Ten quick-drying 0.5 mm gel pens in assorted colours. Smooth on any paper.',
    rating: 4.3,
    reviewCount: 158,
  },
  'OFF-003': {
    description: 'Six pads of 76 x 76 mm sticky notes that stay put and peel off clean.',
    rating: 4.1,
    reviewCount: 97,
  },
  'OFF-004': {
    description: 'Solid oak organiser with five compartments for pens, cards and a phone.',
    rating: 4.7,
    reviewCount: 63,
  },
  'OFF-005': {
    description: '500 sheets of 80 gsm A4 paper for laser and inkjet printers.',
    rating: 4.4,
    reviewCount: 301,
  },
  'OFF-006': {
    description: 'Four low-odour dry-erase markers with a chisel tip: black, blue, red and green.',
    rating: 3.8,
    reviewCount: 42,
  },
  'FUR-001': {
    description: 'Electric sit-stand desk, 140 x 70 cm oak top, two motors and four height presets.',
    rating: 4.8,
    reviewCount: 189,
  },
  'FUR-002': {
    description: 'Mesh-back task chair with adjustable lumbar support, 4D armrests and soft-floor castors.',
    rating: 4.6,
    reviewCount: 276,
  },
  'FUR-003': {
    description: 'Five-shelf bookcase in oak veneer, 180 cm tall, with a wall anchor kit.',
    rating: 4.2,
    reviewCount: 54,
  },
  'FUR-004': {
    description: 'Three-drawer steel filing cabinet that takes A4 hanging files, with one lock for all drawers.',
    rating: 4.0,
    reviewCount: 38,
  },
  'FUR-005': {
    description: 'Gas-spring monitor arm for one screen up to 32 inches and 9 kg, with desk clamp.',
    rating: 4.5,
    reviewCount: 122,
  },
  'FUR-006': {
    description: 'Angled footrest with a textured top that rocks gently or locks in place.',
    rating: 3.9,
    reviewCount: 47,
  },
  'ELE-001': {
    description: 'Slim wireless keyboard with quiet low-profile keys, Bluetooth for three devices and USB-C charging.',
    rating: 4.4,
    reviewCount: 233,
  },
  'ELE-002': {
    description: 'Compact wireless mouse with silent clicks and a battery that lasts about a year.',
    rating: 4.2,
    reviewCount: 187,
  },
  'ELE-003': {
    description: 'Seven-port USB-C hub: HDMI 4K, two USB-A, SD card, Ethernet and 100 W pass-through charging.',
    rating: 4.1,
    reviewCount: 145,
  },
  'ELE-004': {
    description: '1080p webcam with autofocus, two microphones and a privacy shutter.',
    rating: 3.7,
    reviewCount: 89,
  },
  'ELE-005': {
    description: 'Over-ear headset with a noise-cancelling boom microphone and inline mute.',
    rating: 4.5,
    reviewCount: 164,
  },
  'ELE-006': {
    description: '27 inch 1440p monitor with USB-C power delivery and a height-adjustable stand.',
    rating: 4.7,
    reviewCount: 208,
  },
  'SOF-001': {
    description: 'Invoicing for one business: quotes, invoices and payment reminders. Perpetual licence.',
    rating: 4.3,
    reviewCount: 71,
  },
  'SOF-002': {
    description: 'Encrypted cloud backup for up to five computers, one year, 1 TB of storage.',
    rating: 4.0,
    reviewCount: 66,
  },
  'SOF-003': {
    description: 'One seat of team chat with channels, calls and file sharing, billed monthly.',
    rating: 3.6,
    reviewCount: 35,
  },
  'SOF-004': {
    description: 'One password manager seat with shared vaults and breach alerts, billed monthly.',
    rating: 4.9,
    reviewCount: 118,
  },
  'SOF-005': {
    description: 'Vector, photo and layout tools in one design suite. One-year licence for one user.',
    rating: 4.4,
    reviewCount: 92,
  },
  'SOF-006': {
    description: 'Priority support for one year: phone and email help on working days within four hours.',
    rating: 4.2,
    reviewCount: 29,
  },
};

export const categorySlug = (category: string) => CATEGORY_DETAILS[category]?.slug ?? category.toLowerCase();
export const productImage = (sku: string) => `/products/${sku.toLowerCase()}.webp`;
export const categoryImage = (slug: string) => `/products/cat-${slug}.webp`;

/** Card numbers the checkout accepts. Test data only: no real card is ever accepted. */
export const TEST_CARD_OK = '4242424242424242';
export const TEST_CARD_DECLINED = '4000000000000002';
