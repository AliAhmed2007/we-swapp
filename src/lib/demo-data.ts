import type { CategoryRecord } from '@/features/listings/actions';
import type { ListingWithRelations } from '@/features/listings/components/listing-card';
import type { ImpactLog } from '@/features/sustainability/impact';

/**
 * Demo data shown when Supabase cannot be reached.
 * Mirrors supabase/seed.sql: change both together so the totals stay the same.
 * All money values are in EGP. The people are fictional.
 */

// The avg_value_usd column keeps its original database name but stores EGP.
export const DEMO_CATEGORIES: CategoryRecord[] = [
  { id: 1, name: 'Electronics', slug: 'electronics', avg_weight_kg: 0.5, avg_value_usd: 600 },
  { id: 2, name: 'Textbooks', slug: 'textbooks', avg_weight_kg: 1.2, avg_value_usd: 200 },
  { id: 3, name: 'Furniture', slug: 'furniture', avg_weight_kg: 15, avg_value_usd: 1500 },
  { id: 4, name: 'Clothing', slug: 'clothing', avg_weight_kg: 0.3, avg_value_usd: 250 },
  { id: 5, name: 'Kitchen & Dining', slug: 'kitchen-dining', avg_weight_kg: 2, avg_value_usd: 400 },
  { id: 6, name: 'Sports & Outdoors', slug: 'sports-outdoors', avg_weight_kg: 1.5, avg_value_usd: 400 },
  { id: 7, name: 'School Supplies', slug: 'school-supplies', avg_weight_kg: 0.2, avg_value_usd: 300 },
  { id: 8, name: 'Home Decor', slug: 'home-decor', avg_weight_kg: 1, avg_value_usd: 250 },
  { id: 9, name: 'Musical Instruments', slug: 'musical-instruments', avg_weight_kg: 3, avg_value_usd: 2500 },
  { id: 10, name: 'Other', slug: 'other', avg_weight_kg: 1, avg_value_usd: 200 },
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

const demoStudent = (id: string, fullName: string, emailName: string, spot: string) => ({
  id,
  profile: {
    full_name: fullName,
    university_email: `demo.${emailName}@sutech.edu.eg`,
    campus_location: spot,
    phone_number: null,
    is_verified: true,
  },
});

const mariam = demoStudent('11111111-1111-4111-8111-111111111101', 'Mariam Adel', 'mariam', 'Library');
const youssef = demoStudent('11111111-1111-4111-8111-111111111102', 'Youssef Nabil', 'youssef', 'Auditorium');
const nourhan = demoStudent('11111111-1111-4111-8111-111111111103', 'Nourhan Samir', 'nourhan', 'Grab and Go');
const karim = demoStudent('11111111-1111-4111-8111-111111111104', 'Karim Mostafa', 'karim', 'Football court');
const salma = demoStudent('11111111-1111-4111-8111-111111111105', 'Salma Tarek', 'salma', 'Relish');
const mahmoud = demoStudent('11111111-1111-4111-8111-111111111106', 'Mahmoud Fathy', 'mahmoud', 'Paddle court');

export const DEMO_LISTINGS: DemoListingDetail[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    user_id: youssef.id,
    category_id: 2,
    title: 'Stewart Calculus, 8th Edition',
    description:
      'Clean copy with light pencil notes in chapters 1 to 3. Covers Math 1 and Math 2.',
    listing_type: 'SWAP',
    condition: 'LIKE_NEW',
    price: 0,
    swap_preference: 'Linear Algebra textbook or a scientific calculator',
    images: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Library',
    status: 'AVAILABLE',
    views_count: 42,
    created_at: hoursAgo(2),
    updated_at: hoursAgo(2),
    profiles: youssef.profile,
    categories: { name: 'Textbooks', slug: 'textbooks' },
  },
  {
    id: '22222222-2222-4222-8222-222222222205',
    user_id: nourhan.id,
    category_id: 4,
    title: 'Chemistry Lab Coat (Size M)',
    description:
      'Graduating this semester, so it is free for a student starting chemistry labs. Freshly washed, no stains.',
    listing_type: 'DONATE',
    condition: 'LIKE_NEW',
    price: 0,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Grab and Go',
    status: 'AVAILABLE',
    views_count: 53,
    created_at: hoursAgo(3),
    updated_at: hoursAgo(3),
    profiles: nourhan.profile,
    categories: { name: 'Clothing', slug: 'clothing' },
  },
  {
    id: '22222222-2222-4222-8222-222222222209',
    user_id: youssef.id,
    category_id: 1,
    title: 'Casio fx-991EX Scientific Calculator',
    description:
      'Works perfectly and includes the slide cover. Check with your instructor that it is allowed in your exam.',
    listing_type: 'SELL',
    condition: 'LIKE_NEW',
    price: 450,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Auditorium',
    status: 'AVAILABLE',
    views_count: 74,
    created_at: hoursAgo(4),
    updated_at: hoursAgo(4),
    profiles: youssef.profile,
    categories: { name: 'Electronics', slug: 'electronics' },
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    user_id: mahmoud.id,
    category_id: 1,
    title: 'Digital Multimeter and Breadboard Kit',
    description:
      'Multimeter, breadboard and jumper wires from the circuits lab. Everything works.',
    listing_type: 'SWAP',
    condition: 'GOOD',
    price: 0,
    swap_preference: 'Casio fx-991 calculator',
    images: [
      'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Auditorium',
    status: 'AVAILABLE',
    views_count: 67,
    created_at: hoursAgo(5),
    updated_at: hoursAgo(5),
    profiles: mahmoud.profile,
    categories: { name: 'Electronics', slug: 'electronics' },
  },
  {
    id: '22222222-2222-4222-8222-222222222206',
    user_id: nourhan.id,
    category_id: 7,
    title: 'Molecular Model Kit',
    description:
      'Ball-and-stick kit in its original box. Helps a lot with organic chemistry.',
    listing_type: 'DONATE',
    condition: 'GOOD',
    price: 0,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Library',
    status: 'AVAILABLE',
    views_count: 39,
    created_at: hoursAgo(8),
    updated_at: hoursAgo(8),
    profiles: nourhan.profile,
    categories: { name: 'School Supplies', slug: 'school-supplies' },
  },
  {
    id: '22222222-2222-4222-8222-222222222210',
    user_id: karim.id,
    category_id: 2,
    title: 'University Physics (Young and Freedman)',
    description:
      'Hardcover in good condition. Covers Physics 1 and Physics 2.',
    listing_type: 'SELL',
    condition: 'GOOD',
    price: 180,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1589998059171-988d887df646?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Football court',
    status: 'AVAILABLE',
    views_count: 46,
    created_at: hoursAgo(12),
    updated_at: hoursAgo(12),
    profiles: karim.profile,
    categories: { name: 'Textbooks', slug: 'textbooks' },
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    user_id: salma.id,
    category_id: 7,
    title: 'Engineering Drafting Kit',
    description:
      'Compass set, scale ruler, set squares and technical pens. Used for one engineering drawing course.',
    listing_type: 'SWAP',
    condition: 'GOOD',
    price: 0,
    swap_preference: 'Lab coat (size S) or safety goggles',
    images: [
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Relish',
    status: 'AVAILABLE',
    views_count: 29,
    created_at: hoursAgo(24),
    updated_at: hoursAgo(24),
    profiles: salma.profile,
    categories: { name: 'School Supplies', slug: 'school-supplies' },
  },
  {
    id: '22222222-2222-4222-8222-222222222207',
    user_id: salma.id,
    category_id: 7,
    title: 'Lab Safety Goggles',
    description:
      'Clear anti-fog goggles, used for one semester. No scratches.',
    listing_type: 'DONATE',
    condition: 'LIKE_NEW',
    price: 0,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Varieties',
    status: 'AVAILABLE',
    views_count: 61,
    created_at: hoursAgo(26),
    updated_at: hoursAgo(26),
    profiles: salma.profile,
    categories: { name: 'School Supplies', slug: 'school-supplies' },
  },
  {
    id: '22222222-2222-4222-8222-222222222211',
    user_id: mahmoud.id,
    category_id: 2,
    title: 'Engineering Mathematics (Stroud)',
    description:
      'Worked examples for every topic. Light wear on the cover.',
    listing_type: 'SELL',
    condition: 'GOOD',
    price: 150,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1453733190371-0a9bedd82893?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Paddle court',
    status: 'AVAILABLE',
    views_count: 58,
    created_at: hoursAgo(30),
    updated_at: hoursAgo(30),
    profiles: mahmoud.profile,
    categories: { name: 'Textbooks', slug: 'textbooks' },
  },
  {
    id: '22222222-2222-4222-8222-222222222204',
    user_id: karim.id,
    category_id: 2,
    title: 'Engineering Mechanics: Statics (Hibbeler)',
    description:
      'All pages intact, a few highlighted examples.',
    listing_type: 'SWAP',
    condition: 'GOOD',
    price: 0,
    swap_preference: 'Engineering Mechanics: Dynamics',
    images: [
      'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Football court',
    status: 'AVAILABLE',
    views_count: 88,
    created_at: hoursAgo(48),
    updated_at: hoursAgo(48),
    profiles: karim.profile,
    categories: { name: 'Textbooks', slug: 'textbooks' },
  },
  {
    id: '22222222-2222-4222-8222-222222222208',
    user_id: mariam.id,
    category_id: 7,
    title: 'Bundle of 6 Unused Graph Notebooks',
    description:
      'Brand new A5 graph notebooks with highlighters.',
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
    profiles: mariam.profile,
    categories: { name: 'School Supplies', slug: 'school-supplies' },
  },
  {
    id: '22222222-2222-4222-8222-222222222212',
    user_id: youssef.id,
    category_id: 2,
    title: 'Introduction to Algorithms (CLRS)',
    description:
      'Reference book for data structures and algorithms. No highlighting inside.',
    listing_type: 'SELL',
    condition: 'LIKE_NEW',
    price: 220,
    swap_preference: null,
    images: [
      'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=900&q=80',
    ],
    campus_spot: 'Library',
    status: 'AVAILABLE',
    views_count: 64,
    created_at: hoursAgo(72),
    updated_at: hoursAgo(72),
    profiles: youssef.profile,
    categories: { name: 'Textbooks', slug: 'textbooks' },
  },
];

// One row per completed demo exchange. Every impact figure is summed from these rows.
export const DEMO_IMPACT_LOGS: ImpactLog[] = [
  { sellerId: youssef.id, sellerName: youssef.profile.full_name, categoryName: 'Electronics', categorySlug: 'electronics', wasteKg: 0.5, moneySaved: 900 }, // Casio fx-82 Scientific Calculator
  { sellerId: nourhan.id, sellerName: nourhan.profile.full_name, categoryName: 'Textbooks', categorySlug: 'textbooks', wasteKg: 1.2, moneySaved: 200 }, // General Chemistry Textbook
  { sellerId: karim.id, sellerName: karim.profile.full_name, categoryName: 'Clothing', categorySlug: 'clothing', wasteKg: 0.3, moneySaved: 250 }, // Workshop Lab Coat (Size L)
  { sellerId: salma.id, sellerName: salma.profile.full_name, categoryName: 'School Supplies', categorySlug: 'school-supplies', wasteKg: 0.2, moneySaved: 180 }, // Compass and Set Square Kit
  { sellerId: youssef.id, sellerName: youssef.profile.full_name, categoryName: 'Textbooks', categorySlug: 'textbooks', wasteKg: 1.2, moneySaved: 300 }, // Discrete Mathematics Textbook
  { sellerId: mahmoud.id, sellerName: mahmoud.profile.full_name, categoryName: 'Textbooks', categorySlug: 'textbooks', wasteKg: 1.2, moneySaved: 110 }, // Electric Circuits Textbook
  { sellerId: nourhan.id, sellerName: nourhan.profile.full_name, categoryName: 'Textbooks', categorySlug: 'textbooks', wasteKg: 1.2, moneySaved: 200 }, // Organic Chemistry Textbook
  { sellerId: salma.id, sellerName: salma.profile.full_name, categoryName: 'School Supplies', categorySlug: 'school-supplies', wasteKg: 0.2, moneySaved: 300 }, // Molecular Model Kit (Student Set)
  { sellerId: mahmoud.id, sellerName: mahmoud.profile.full_name, categoryName: 'Textbooks', categorySlug: 'textbooks', wasteKg: 1.2, moneySaved: 300 }, // Digital Design Textbook
];
