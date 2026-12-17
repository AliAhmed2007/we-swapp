import type { CategoryRecord } from '@/features/listings/actions';
import type { ListingWithRelations } from '@/features/listings/components/listing-card';
import type {
  SustainabilityTotals,
  CategoryImpact,
  EcoLeader,
} from '@/features/sustainability/actions';

/**
 * Mirrors supabase/seed.sql so the platform looks rich and production-ready
 * immediately even when local Supabase Docker is stopped.
 * Automatically bypassed whenever live Supabase is reachable.
 */

export const DEMO_CATEGORIES: CategoryRecord[] = [
  { id: 1, name: 'Electronics', slug: 'electronics', avg_weight_kg: 0.5, avg_value_usd: 150 },
  { id: 2, name: 'Textbooks', slug: 'textbooks', avg_weight_kg: 1.2, avg_value_usd: 80 },
  { id: 3, name: 'Furniture', slug: 'furniture', avg_weight_kg: 15.0, avg_value_usd: 200 },
  { id: 4, name: 'Clothing', slug: 'clothing', avg_weight_kg: 0.3, avg_value_usd: 25 },
  { id: 5, name: 'Kitchen & Dining', slug: 'kitchen-dining', avg_weight_kg: 2.0, avg_value_usd: 40 },
  { id: 6, name: 'Sports & Outdoors', slug: 'sports-outdoors', avg_weight_kg: 1.5, avg_value_usd: 60 },
  { id: 7, name: 'School Supplies', slug: 'school-supplies', avg_weight_kg: 0.2, avg_value_usd: 15 },
  { id: 8, name: 'Home Decor', slug: 'home-decor', avg_weight_kg: 1.0, avg_value_usd: 35 },
  { id: 9, name: 'Musical Instruments', slug: 'musical-instruments', avg_weight_kg: 3.0, avg_value_usd: 300 },
  { id: 10, name: 'Other', slug: 'other', avg_weight_kg: 1.0, avg_value_usd: 20 },
];

export type DemoListingDetail = ListingWithRelations & {
  profiles: {
    full_name: string;
    university_email: string;
    campus_location: string | null;
    phone_number: string | null;
    is_verified: boolean;
  };
};

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3600_000).toISOString();

export const DEMO_LISTINGS: DemoListingDetail[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    user_id: '11111111-1111-4111-8111-111111111102',
    category_id: 2,
    title: 'Stewart Calculus 8th Edition (Hardcover)',
    description:
      'Clean copy with zero torn pages and minimal pencil notes in chapters 1-3. Includes formula cheat-sheet card. Saved me through Calc I & II!',
    listing_type: 'SWAP',
    condition: 'LIKE_NEW',
    price: 0,
    swap_preference: 'Linear Algebra textbook (Lay) or TI-84 calculator',
    images: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Library',
    status: 'AVAILABLE',
    views_count: 42,
    created_at: hoursAgo(2),
    updated_at: hoursAgo(2),
    profiles: {
      full_name: 'Alex Chen',
      university_email: 'alex.chen@university.edu',
      campus_location: 'Auditorium',
      phone_number: '+15551001002',
      is_verified: true,
    },
    categories: { name: 'Textbooks', slug: 'textbooks' },
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    user_id: '11111111-1111-4111-8111-111111111106',
    category_id: 1,
    title: 'Sony WH-1000XM4 Wireless Noise-Canceling Headphones',
    description:
      'Amazing for quiet library study sessions. Battery still holds 28+ hours. Comes with original hard travel case and USB-C charging cable.',
    listing_type: 'SWAP',
    condition: 'LIKE_NEW',
    price: 0,
    swap_preference: 'Mechanical keyboard (compact 75%) or 24-inch external monitor',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Auditorium',
    status: 'AVAILABLE',
    views_count: 67,
    created_at: hoursAgo(5),
    updated_at: hoursAgo(5),
    profiles: {
      full_name: 'David Brooks',
      university_email: 'david.brooks@university.edu',
      campus_location: 'Paddle court',
      phone_number: '+15551001006',
      is_verified: true,
    },
    categories: { name: 'Electronics', slug: 'electronics' },
  },
  {
    id: '22222222-2222-4222-8222-222222222205',
    user_id: '11111111-1111-4111-8111-111111111103',
    category_id: 4,
    title: 'Chemistry Lab Coat (Size M) + Safety Goggles',
    description:
      'Graduating this semester and passing these along for free to a freshman taking Chem 101! Freshly laundered, zero stains.',
    listing_type: 'DONATE',
    condition: 'LIKE_NEW',
    price: 0,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Grab and Go',
    status: 'AVAILABLE',
    views_count: 53,
    created_at: hoursAgo(3),
    updated_at: hoursAgo(3),
    profiles: {
      full_name: 'Sara Patel',
      university_email: 'sara.patel@university.edu',
      campus_location: 'Grab and Go',
      phone_number: '+15551001003',
      is_verified: true,
    },
    categories: { name: 'Clothing', slug: 'clothing' },
  },
  {
    id: '22222222-2222-4222-8222-222222222209',
    user_id: '11111111-1111-4111-8111-111111111102',
    category_id: 1,
    title: 'TI-84 Plus CE Color Graphing Calculator',
    description:
      'Approved for all campus math & engineering exams. Screen is scratch-free and includes charging cable and slide cover.',
    listing_type: 'SELL',
    condition: 'LIKE_NEW',
    price: 45,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Auditorium',
    status: 'AVAILABLE',
    views_count: 74,
    created_at: hoursAgo(4),
    updated_at: hoursAgo(4),
    profiles: {
      full_name: 'Alex Chen',
      university_email: 'alex.chen@university.edu',
      campus_location: 'Auditorium',
      phone_number: '+15551001002',
      is_verified: true,
    },
    categories: { name: 'Electronics', slug: 'electronics' },
  },
  {
    id: '22222222-2222-4222-8222-222222222206',
    user_id: '11111111-1111-4111-8111-111111111103',
    category_id: 2,
    title: 'Organic Chemistry Molecular Model Kit + Study Guide',
    description:
      'Complete 240-piece ball-and-stick model kit in original box. Huge lifesaver for stereochemistry exams. Free to any student who needs it!',
    listing_type: 'DONATE',
    condition: 'GOOD',
    price: 0,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Library',
    status: 'AVAILABLE',
    views_count: 39,
    created_at: hoursAgo(8),
    updated_at: hoursAgo(8),
    profiles: {
      full_name: 'Sara Patel',
      university_email: 'sara.patel@university.edu',
      campus_location: 'Grab and Go',
      phone_number: '+15551001003',
      is_verified: true,
    },
    categories: { name: 'Textbooks', slug: 'textbooks' },
  },
  {
    id: '22222222-2222-4222-8222-222222222210',
    user_id: '11111111-1111-4111-8111-111111111104',
    category_id: 5,
    title: 'Stainless Steel Rapid-Boil Electric Kettle (1.7L)',
    description:
      'Boils water for tea, coffee, or ramen in under 2 minutes. Auto shut-off safety feature (dorm-approved).',
    listing_type: 'SELL',
    condition: 'GOOD',
    price: 12,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Football court',
    status: 'AVAILABLE',
    views_count: 46,
    created_at: hoursAgo(12),
    updated_at: hoursAgo(12),
    profiles: {
      full_name: 'Omar Hassan',
      university_email: 'omar.hassan@university.edu',
      campus_location: 'Football court',
      phone_number: '+15551001004',
      is_verified: true,
    },
    categories: { name: 'Kitchen & Dining', slug: 'kitchen-dining' },
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    user_id: '11111111-1111-4111-8111-111111111105',
    category_id: 7,
    title: 'Complete Architecture Drafting & Sketching Kit',
    description:
      'Includes aluminum scale ruler, Staedtler technical pens, compass set, and A3 carrying tube. Lightly used for one studio semester.',
    listing_type: 'SWAP',
    condition: 'GOOD',
    price: 0,
    swap_preference: 'Desk lamp, warm LED string lights, or indoor potted plants',
    images: [
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Relish',
    status: 'AVAILABLE',
    views_count: 29,
    created_at: hoursAgo(24),
    updated_at: hoursAgo(24),
    profiles: {
      full_name: 'Lena Kim',
      university_email: 'lena.kim@university.edu',
      campus_location: 'Relish',
      phone_number: '+15551001005',
      is_verified: true,
    },
    categories: { name: 'School Supplies', slug: 'school-supplies' },
  },
  {
    id: '22222222-2222-4222-8222-222222222207',
    user_id: '11111111-1111-4111-8111-111111111105',
    category_id: 8,
    title: 'Minimalist Warm LED Architect Desk Lamp',
    description:
      'Adjustable metal arm with 3 brightness modes and warm study light. Moving out of dorms next week so giving it away free.',
    listing_type: 'DONATE',
    condition: 'LIKE_NEW',
    price: 0,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Relish',
    status: 'AVAILABLE',
    views_count: 61,
    created_at: hoursAgo(26),
    updated_at: hoursAgo(26),
    profiles: {
      full_name: 'Lena Kim',
      university_email: 'lena.kim@university.edu',
      campus_location: 'Relish',
      phone_number: '+15551001005',
      is_verified: true,
    },
    categories: { name: 'Home Decor', slug: 'home-decor' },
  },
  {
    id: '22222222-2222-4222-8222-222222222211',
    user_id: '11111111-1111-4111-8111-111111111106',
    category_id: 9,
    title: 'Yamaha FG800 Acoustic Guitar + Padded Gig Bag',
    description:
      'Rich warm sound, recently restrung with Elixir light strings. Comes with capo, tuner, and padded backpack gig bag.',
    listing_type: 'SELL',
    condition: 'LIKE_NEW',
    price: 95,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Paddle court',
    status: 'AVAILABLE',
    views_count: 58,
    created_at: hoursAgo(30),
    updated_at: hoursAgo(30),
    profiles: {
      full_name: 'David Brooks',
      university_email: 'david.brooks@university.edu',
      campus_location: 'Paddle court',
      phone_number: '+15551001006',
      is_verified: true,
    },
    categories: { name: 'Musical Instruments', slug: 'musical-instruments' },
  },
  {
    id: '22222222-2222-4222-8222-222222222204',
    user_id: '11111111-1111-4111-8111-111111111104',
    category_id: 6,
    title: 'Campus Commuter Hybrid Bike + U-Lock',
    description:
      'Lightweight 7-speed campus bike with freshly tuned brakes and a heavy-duty Kryptonite U-lock. Great for getting across campus in 5 minutes.',
    listing_type: 'SWAP',
    condition: 'GOOD',
    price: 0,
    swap_preference: 'Acoustic guitar or compact mini-fridge for dorm',
    images: [
      'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Football court',
    status: 'AVAILABLE',
    views_count: 88,
    created_at: hoursAgo(48),
    updated_at: hoursAgo(48),
    profiles: {
      full_name: 'Omar Hassan',
      university_email: 'omar.hassan@university.edu',
      campus_location: 'Football court',
      phone_number: '+15551001004',
      is_verified: true,
    },
    categories: { name: 'Sports & Outdoors', slug: 'sports-outdoors' },
  },
  {
    id: '22222222-2222-4222-8222-222222222208',
    user_id: '11111111-1111-4111-8111-111111111101',
    category_id: 7,
    title: 'Bundle of 6 Unused Grid Notebooks & Highlighters',
    description:
      'Leftover supplies from our student sustainability orientation. Brand new A5 dot-grid notebooks and pastel highlighters.',
    listing_type: 'DONATE',
    condition: 'NEW',
    price: 0,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Grab and Go',
    status: 'AVAILABLE',
    views_count: 34,
    created_at: hoursAgo(52),
    updated_at: hoursAgo(52),
    profiles: {
      full_name: 'Maya Al-Mansoor',
      university_email: 'admin@university.edu',
      campus_location: 'Library',
      phone_number: '+15551001001',
      is_verified: true,
    },
    categories: { name: 'School Supplies', slug: 'school-supplies' },
  },
  {
    id: '22222222-2222-4222-8222-222222222212',
    user_id: '11111111-1111-4111-8111-111111111102',
    category_id: 2,
    title: 'Introduction to Algorithms (CLRS 4th Edition)',
    description:
      'Essential CS algorithms reference. Crisp spine, no highlighting inside. Retails for $95+ at the campus bookstore.',
    listing_type: 'SELL',
    condition: 'LIKE_NEW',
    price: 22,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Library',
    status: 'AVAILABLE',
    views_count: 64,
    created_at: hoursAgo(72),
    updated_at: hoursAgo(72),
    profiles: {
      full_name: 'Alex Chen',
      university_email: 'alex.chen@university.edu',
      campus_location: 'Auditorium',
      phone_number: '+15551001002',
      is_verified: true,
    },
    categories: { name: 'Textbooks', slug: 'textbooks' },
  },
];

export const DEMO_SUSTAINABILITY_TOTALS: SustainabilityTotals = {
  totalWasteDiverted: 20.7,
  totalMoneySaved: 742,
  totalTransactions: 6,
  totalCo2Avoided: 99.2,
};

export const DEMO_CATEGORY_BREAKDOWN: CategoryImpact[] = [
  { categoryName: 'Furniture', wasteKg: 15.0, moneySaved: 200, co2AvoidedKg: 30.0, transactionCount: 1 },
  { categoryName: 'Kitchen & Dining', wasteKg: 2.0, moneySaved: 32, co2AvoidedKg: 4.0, transactionCount: 1 },
  { categoryName: 'Sports & Outdoors', wasteKg: 1.5, moneySaved: 60, co2AvoidedKg: 3.0, transactionCount: 1 },
  { categoryName: 'Textbooks', wasteKg: 1.2, moneySaved: 120, co2AvoidedKg: 2.2, transactionCount: 1 },
  { categoryName: 'Electronics', wasteKg: 1.0, moneySaved: 330, co2AvoidedKg: 60.0, transactionCount: 2 },
];

export const DEMO_ECO_LEADERS: EcoLeader[] = [
  {
    sellerId: '11111111-1111-4111-8111-111111111103',
    fullName: 'Sara Patel',
    exchangesCount: 1,
    wasteDivertedKg: 15.0,
    moneySaved: 200,
  },
  {
    sellerId: '11111111-1111-4111-8111-111111111105',
    fullName: 'Lena Kim',
    exchangesCount: 1,
    wasteDivertedKg: 2.0,
    moneySaved: 32,
  },
  {
    sellerId: '11111111-1111-4111-8111-111111111102',
    fullName: 'Alex Chen',
    exchangesCount: 2,
    wasteDivertedKg: 1.7,
    moneySaved: 345,
  },
  {
    sellerId: '11111111-1111-4111-8111-111111111104',
    fullName: 'Omar Hassan',
    exchangesCount: 1,
    wasteDivertedKg: 1.5,
    moneySaved: 60,
  },
  {
    sellerId: '11111111-1111-4111-8111-111111111106',
    fullName: 'David Brooks',
    exchangesCount: 1,
    wasteDivertedKg: 0.5,
    moneySaved: 105,
  },
];
