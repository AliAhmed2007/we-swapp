-- ============================================================================
-- We-Swap demo data
-- Safe to re-run on local Supabase (`npx supabase db reset`) and on Supabase
-- Cloud (SQL Editor, after `setup-production.sql`). It only touches the demo
-- accounts and demo listings below, which it resets to this content.
--
-- Mirrors src/lib/demo-data.ts: change both together.
-- All money values are in EGP. The people are fictional.
--
-- New demo accounts use the password WeSwapDemo123! Re-running does not change
-- the password of an account that already exists.
--   Admin:    demo.mariam@sutech.edu.eg
--   Students: demo.youssef, demo.nourhan, demo.karim, demo.salma, demo.mahmoud
--             (all @sutech.edu.eg)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Categories. avg_value_usd keeps its original name but stores EGP.
INSERT INTO public.categories (name, slug, avg_weight_kg, avg_value_usd) VALUES
  ('Electronics', 'electronics', 0.50, 600.00),
  ('Textbooks', 'textbooks', 1.20, 200.00),
  ('Furniture', 'furniture', 15.00, 1500.00),
  ('Clothing', 'clothing', 0.30, 250.00),
  ('Kitchen & Dining', 'kitchen-dining', 2.00, 400.00),
  ('Sports & Outdoors', 'sports-outdoors', 1.50, 400.00),
  ('School Supplies', 'school-supplies', 0.20, 300.00),
  ('Home Decor', 'home-decor', 1.00, 250.00),
  ('Musical Instruments', 'musical-instruments', 3.00, 2500.00),
  ('Other', 'other', 1.00, 200.00)
ON CONFLICT (slug) DO UPDATE SET
  avg_weight_kg = EXCLUDED.avg_weight_kg,
  avg_value_usd = EXCLUDED.avg_value_usd;

DO $$
DECLARE
  v_pass TEXT := crypt('WeSwapDemo123!', gen_salt('bf'));
  u_mariam UUID := '11111111-1111-4111-8111-111111111101';
  u_youssef UUID := '11111111-1111-4111-8111-111111111102';
  u_nourhan UUID := '11111111-1111-4111-8111-111111111103';
  u_karim UUID := '11111111-1111-4111-8111-111111111104';
  u_salma UUID := '11111111-1111-4111-8111-111111111105';
  u_mahmoud UUID := '11111111-1111-4111-8111-111111111106';
  demo_listings UUID[] := ARRAY(
    SELECT ('22222222-2222-4222-8222-2222222222' || lpad(n::text, 2, '0'))::uuid
    FROM generate_series(1, 21) AS n
  );
BEGIN
  -- 2. Demo accounts
  -- GoTrue requires empty strings, not NULL, in the token and change columns.
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password,
    email_confirmed_at, confirmation_token, recovery_token,
    email_change_token_new, email_change, email_change_token_current,
    reauthentication_token, phone_change, phone_change_token,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) VALUES
    (u_mariam, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'demo.mariam@sutech.edu.eg', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Mariam Adel"}', NOW() - INTERVAL '45 days', NOW()),
    (u_youssef, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'demo.youssef@sutech.edu.eg', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Youssef Nabil"}', NOW() - INTERVAL '39 days', NOW()),
    (u_nourhan, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'demo.nourhan@sutech.edu.eg', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Nourhan Samir"}', NOW() - INTERVAL '33 days', NOW()),
    (u_karim, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'demo.karim@sutech.edu.eg', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Karim Mostafa"}', NOW() - INTERVAL '27 days', NOW()),
    (u_salma, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'demo.salma@sutech.edu.eg', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Salma Tarek"}', NOW() - INTERVAL '21 days', NOW()),
    (u_mahmoud, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'demo.mahmoud@sutech.edu.eg', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Mahmoud Fathy"}', NOW() - INTERVAL '15 days', NOW())
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    raw_user_meta_data = EXCLUDED.raw_user_meta_data,
    updated_at = NOW();

  INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  SELECT
    u.id, u.id, u.id::text,
    jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
    'email', NOW(), NOW(), NOW()
  FROM auth.users u
  WHERE u.id IN (u_mariam, u_youssef, u_nourhan, u_karim, u_salma, u_mahmoud)
  ON CONFLICT (provider_id, provider) DO UPDATE SET
    identity_data = EXCLUDED.identity_data,
    updated_at = NOW();

  INSERT INTO public.profiles (id, full_name, university_email, phone_number, campus_location, bio, role, is_verified, is_banned) VALUES
    (u_mariam, 'Mariam Adel', 'demo.mariam@sutech.edu.eg', NULL, 'Library', 'Sustainability lead and campus exchange coordinator.', 'ADMIN', true, false),
    (u_youssef, 'Youssef Nabil', 'demo.youssef@sutech.edu.eg', NULL, 'Auditorium', 'Computer science student. Happy to trade textbooks and calculators.', 'STUDENT', true, false),
    (u_nourhan, 'Nourhan Samir', 'demo.nourhan@sutech.edu.eg', NULL, 'Grab and Go', 'Final-year student passing on lab gear and chemistry books.', 'STUDENT', true, false),
    (u_karim, 'Karim Mostafa', 'demo.karim@sutech.edu.eg', NULL, 'Football court', 'Mechanical engineering student. Mechanics and physics books.', 'STUDENT', true, false),
    (u_salma, 'Salma Tarek', 'demo.salma@sutech.edu.eg', NULL, 'Relish', 'Engineering drawing and lab supplies.', 'STUDENT', true, false),
    (u_mahmoud, 'Mahmoud Fathy', 'demo.mahmoud@sutech.edu.eg', NULL, 'Paddle court', 'Electronics student. Circuits lab tools and maths books.', 'STUDENT', true, false)
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    university_email = EXCLUDED.university_email,
    phone_number = EXCLUDED.phone_number,
    campus_location = EXCLUDED.campus_location,
    bio = EXCLUDED.bio,
    role = EXCLUDED.role,
    is_verified = EXCLUDED.is_verified;

  -- 3. Listings: 01-12 are available, 13-21 are completed below
  DELETE FROM public.transaction_impact_logs WHERE listing_id = ANY (demo_listings);

  INSERT INTO public.listings (
    id, user_id, category_id, title, description, listing_type, condition,
    price, swap_preference, images, campus_spot, status, views_count, created_at
  ) VALUES
    ('22222222-2222-4222-8222-222222222201', u_youssef, (SELECT id FROM public.categories WHERE slug = 'textbooks'), 'Stewart Calculus, 8th Edition',
     'Clean copy with light pencil notes in chapters 1 to 3. Covers Math 1 and Math 2.',
     'SWAP', 'LIKE_NEW', 0, 'Linear Algebra textbook or a scientific calculator',
     ARRAY['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80'],
     'Library', 'AVAILABLE', 42, NOW() - INTERVAL '2 hours'),
    ('22222222-2222-4222-8222-222222222202', u_mahmoud, (SELECT id FROM public.categories WHERE slug = 'electronics'), 'Digital Multimeter and Breadboard Kit',
     'Multimeter, breadboard and jumper wires from the circuits lab. Everything works.',
     'SWAP', 'GOOD', 0, 'Casio fx-991 calculator',
     ARRAY['https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=900&q=80'],
     'Auditorium', 'AVAILABLE', 67, NOW() - INTERVAL '5 hours'),
    ('22222222-2222-4222-8222-222222222203', u_salma, (SELECT id FROM public.categories WHERE slug = 'school-supplies'), 'Engineering Drafting Kit',
     'Compass set, scale ruler, set squares and technical pens. Used for one engineering drawing course.',
     'SWAP', 'GOOD', 0, 'Lab coat (size S) or safety goggles',
     ARRAY['https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80'],
     'Relish', 'AVAILABLE', 29, NOW() - INTERVAL '24 hours'),
    ('22222222-2222-4222-8222-222222222204', u_karim, (SELECT id FROM public.categories WHERE slug = 'textbooks'), 'Engineering Mechanics: Statics (Hibbeler)',
     'All pages intact, a few highlighted examples.',
     'SWAP', 'GOOD', 0, 'Engineering Mechanics: Dynamics',
     ARRAY['https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80'],
     'Football court', 'AVAILABLE', 88, NOW() - INTERVAL '48 hours'),
    ('22222222-2222-4222-8222-222222222205', u_nourhan, (SELECT id FROM public.categories WHERE slug = 'clothing'), 'Chemistry Lab Coat (Size M)',
     'Graduating this semester, so it is free for a student starting chemistry labs. Freshly washed, no stains.',
     'DONATE', 'LIKE_NEW', 0, NULL,
     ARRAY['https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=900&q=80'],
     'Grab and Go', 'AVAILABLE', 53, NOW() - INTERVAL '3 hours'),
    ('22222222-2222-4222-8222-222222222206', u_nourhan, (SELECT id FROM public.categories WHERE slug = 'school-supplies'), 'Molecular Model Kit',
     'Ball-and-stick kit in its original box. Helps a lot with organic chemistry.',
     'DONATE', 'GOOD', 0, NULL,
     ARRAY['https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?auto=format&fit=crop&w=900&q=80'],
     'Library', 'AVAILABLE', 39, NOW() - INTERVAL '8 hours'),
    ('22222222-2222-4222-8222-222222222207', u_salma, (SELECT id FROM public.categories WHERE slug = 'school-supplies'), 'Lab Safety Goggles',
     'Clear anti-fog goggles, used for one semester. No scratches.',
     'DONATE', 'LIKE_NEW', 0, NULL,
     ARRAY['https://images.unsplash.com/photo-1581093588401-fbb62a02f120?auto=format&fit=crop&w=900&q=80'],
     'Varieties', 'AVAILABLE', 61, NOW() - INTERVAL '26 hours'),
    ('22222222-2222-4222-8222-222222222208', u_mariam, (SELECT id FROM public.categories WHERE slug = 'school-supplies'), 'Bundle of 6 Unused Graph Notebooks',
     'Brand new A5 graph notebooks with highlighters.',
     'DONATE', 'NEW', 0, NULL,
     ARRAY['https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=900&q=80'],
     'Grab and Go', 'AVAILABLE', 34, NOW() - INTERVAL '52 hours'),
    ('22222222-2222-4222-8222-222222222209', u_youssef, (SELECT id FROM public.categories WHERE slug = 'electronics'), 'Casio fx-991EX Scientific Calculator',
     'Works perfectly and includes the slide cover. Check with your instructor that it is allowed in your exam.',
     'SELL', 'LIKE_NEW', 450, NULL,
     ARRAY['https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80'],
     'Auditorium', 'AVAILABLE', 74, NOW() - INTERVAL '4 hours'),
    ('22222222-2222-4222-8222-222222222210', u_karim, (SELECT id FROM public.categories WHERE slug = 'textbooks'), 'University Physics (Young and Freedman)',
     'Hardcover in good condition. Covers Physics 1 and Physics 2.',
     'SELL', 'GOOD', 180, NULL,
     ARRAY['https://images.unsplash.com/photo-1589998059171-988d887df646?auto=format&fit=crop&w=900&q=80'],
     'Football court', 'AVAILABLE', 46, NOW() - INTERVAL '12 hours'),
    ('22222222-2222-4222-8222-222222222211', u_mahmoud, (SELECT id FROM public.categories WHERE slug = 'textbooks'), 'Engineering Mathematics (Stroud)',
     'Worked examples for every topic. Light wear on the cover.',
     'SELL', 'GOOD', 150, NULL,
     ARRAY['https://images.unsplash.com/photo-1453733190371-0a9bedd82893?auto=format&fit=crop&w=900&q=80'],
     'Paddle court', 'AVAILABLE', 58, NOW() - INTERVAL '30 hours'),
    ('22222222-2222-4222-8222-222222222212', u_youssef, (SELECT id FROM public.categories WHERE slug = 'textbooks'), 'Introduction to Algorithms (CLRS)',
     'Reference book for data structures and algorithms. No highlighting inside.',
     'SELL', 'LIKE_NEW', 220, NULL,
     ARRAY['https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=900&q=80'],
     'Library', 'AVAILABLE', 64, NOW() - INTERVAL '72 hours'),
    ('22222222-2222-4222-8222-222222222213', u_youssef, (SELECT id FROM public.categories WHERE slug = 'electronics'), 'Casio fx-82 Scientific Calculator',
     'Swapped after Math 2.',
     'SWAP', 'LIKE_NEW', 0, 'Data structures textbook',
     ARRAY['https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80'],
     'Auditorium', 'AVAILABLE', 31, NOW() - INTERVAL '288 hours'),
    ('22222222-2222-4222-8222-222222222214', u_nourhan, (SELECT id FROM public.categories WHERE slug = 'textbooks'), 'General Chemistry Textbook',
     'Passed on to a first-year student.',
     'DONATE', 'GOOD', 0, NULL,
     ARRAY['https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80'],
     'Grab and Go', 'AVAILABLE', 52, NOW() - INTERVAL '240 hours'),
    ('22222222-2222-4222-8222-222222222215', u_karim, (SELECT id FROM public.categories WHERE slug = 'clothing'), 'Workshop Lab Coat (Size L)',
     'Washed and in good condition.',
     'DONATE', 'LIKE_NEW', 0, NULL,
     ARRAY['https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=900&q=80'],
     'Paddle court', 'AVAILABLE', 25, NOW() - INTERVAL '192 hours'),
    ('22222222-2222-4222-8222-222222222216', u_salma, (SELECT id FROM public.categories WHERE slug = 'school-supplies'), 'Compass and Set Square Kit',
     'Complete set from the engineering drawing course.',
     'SELL', 'LIKE_NEW', 120, NULL,
     ARRAY['https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80'],
     'Relish', 'AVAILABLE', 19, NOW() - INTERVAL '168 hours'),
    ('22222222-2222-4222-8222-222222222217', u_youssef, (SELECT id FROM public.categories WHERE slug = 'textbooks'), 'Discrete Mathematics Textbook',
     'Swapped with another student.',
     'SWAP', 'GOOD', 0, 'Linear Algebra textbook',
     ARRAY['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80'],
     'Library', 'AVAILABLE', 44, NOW() - INTERVAL '144 hours'),
    ('22222222-2222-4222-8222-222222222218', u_mahmoud, (SELECT id FROM public.categories WHERE slug = 'textbooks'), 'Electric Circuits Textbook',
     'Used for one semester.',
     'SELL', 'LIKE_NEW', 90, NULL,
     ARRAY['https://images.unsplash.com/photo-1589998059171-988d887df646?auto=format&fit=crop&w=900&q=80'],
     'Auditorium', 'AVAILABLE', 63, NOW() - INTERVAL '96 hours'),
    ('22222222-2222-4222-8222-222222222219', u_nourhan, (SELECT id FROM public.categories WHERE slug = 'textbooks'), 'Organic Chemistry Textbook',
     'Free for the next student taking the course.',
     'DONATE', 'GOOD', 0, NULL,
     ARRAY['https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=900&q=80'],
     'Library', 'AVAILABLE', 37, NOW() - INTERVAL '90 hours'),
    ('22222222-2222-4222-8222-222222222220', u_salma, (SELECT id FROM public.categories WHERE slug = 'school-supplies'), 'Molecular Model Kit (Student Set)',
     'Complete set, passed on after the course.',
     'DONATE', 'GOOD', 0, NULL,
     ARRAY['https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?auto=format&fit=crop&w=900&q=80'],
     'Relish', 'AVAILABLE', 22, NOW() - INTERVAL '84 hours'),
    ('22222222-2222-4222-8222-222222222221', u_mahmoud, (SELECT id FROM public.categories WHERE slug = 'textbooks'), 'Digital Design Textbook',
     'Swapped after the logic design course.',
     'SWAP', 'GOOD', 0, 'Computer architecture textbook',
     ARRAY['https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80'],
     'Sandwich station', 'AVAILABLE', 28, NOW() - INTERVAL '78 hours')
  ON CONFLICT (id) DO UPDATE SET
    user_id = EXCLUDED.user_id,
    category_id = EXCLUDED.category_id,
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    listing_type = EXCLUDED.listing_type,
    condition = EXCLUDED.condition,
    price = EXCLUDED.price,
    swap_preference = EXCLUDED.swap_preference,
    images = EXCLUDED.images,
    campus_spot = EXCLUDED.campus_spot,
    status = EXCLUDED.status,
    views_count = EXCLUDED.views_count,
    created_at = EXCLUDED.created_at,
    updated_at = NOW();

  -- Completing a listing makes the database trigger write its impact log.
  UPDATE public.listings
  SET status = 'COMPLETED'
  WHERE id IN (
    SELECT ('22222222-2222-4222-8222-2222222222' || n)::uuid FROM generate_series(13, 21) AS n
  );

  -- 4. Conversations and messages
  INSERT INTO public.conversations (id, listing_id, buyer_id, seller_id, created_at) VALUES
    ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222201', u_nourhan, u_youssef, NOW() - INTERVAL '1 hour'),
    ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222205', u_karim, u_nourhan, NOW() - INTERVAL '2 hours'),
    ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222209', u_salma, u_youssef, NOW() - INTERVAL '3 hours')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.messages (id, conversation_id, sender_id, content, created_at) VALUES
    ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333301', u_nourhan, 'Hi Youssef! I have a Linear Algebra textbook in good shape. Would you swap it for Stewart Calculus?', NOW() - INTERVAL '55 minutes'),
    ('44444444-4444-4444-8444-444444444402', '33333333-3333-4333-8333-333333333301', u_youssef, 'Yes, that works. It saves us both buying a new book.', NOW() - INTERVAL '48 minutes'),
    ('44444444-4444-4444-8444-444444444403', '33333333-3333-4333-8333-333333333301', u_youssef, '📍 Safe Meetup Proposal: Let''s meet at Library at 15:00. Does that work for you?', NOW() - INTERVAL '45 minutes'),
    ('44444444-4444-4444-8444-444444444404', '33333333-3333-4333-8333-333333333302', u_karim, 'Hi Nourhan! Is the lab coat still available? My chemistry lab starts next week.', NOW() - INTERVAL '2 hours'),
    ('44444444-4444-4444-8444-444444444405', '33333333-3333-4333-8333-333333333302', u_nourhan, 'Yes, it is washed and ready. I can meet at Grab and Go after my 14:00 lab.', NOW() - INTERVAL '1 hour 40 minutes'),
    ('44444444-4444-4444-8444-444444444406', '33333333-3333-4333-8333-333333333303', u_salma, 'Hi! Is the Casio fx-991EX still available for 450 EGP?', NOW() - INTERVAL '3 hours')
  ON CONFLICT (id) DO UPDATE SET content = EXCLUDED.content;

  -- 5. Moderation reports and admin audit log
  INSERT INTO public.listing_reports (id, listing_id, reporter_id, reason, status, created_at) VALUES
    ('55555555-5555-4555-8555-555555555501', '22222222-2222-4222-8222-222222222204', u_mahmoud, 'Please confirm which edition of the book this is.', 'PENDING', NOW() - INTERVAL '5 hours'),
    ('55555555-5555-4555-8555-555555555502', '22222222-2222-4222-8222-222222222212', u_karim, 'Please confirm whether this is an original copy.', 'DISMISSED', NOW() - INTERVAL '2 days')
  ON CONFLICT (id) DO UPDATE SET reason = EXCLUDED.reason;

  INSERT INTO public.admin_audit_logs (id, admin_id, action, target_entity_type, target_entity_id, reason_note, created_at) VALUES
    ('66666666-6666-4666-8666-666666666601', u_mariam, 'VERIFY_USER', 'USER', u_youssef, 'Verified SUT student email', NOW() - INTERVAL '10 days'),
    ('66666666-6666-4666-8666-666666666602', u_mariam, 'VERIFY_USER', 'USER', u_nourhan, 'Verified SUT student email', NOW() - INTERVAL '8 days'),
    ('66666666-6666-4666-8666-666666666603', u_mariam, 'DISMISS_REPORT', 'REPORT', '55555555-5555-4555-8555-555555555502', 'Seller confirmed it is an original copy', NOW() - INTERVAL '2 days')
  ON CONFLICT (id) DO UPDATE SET reason_note = EXCLUDED.reason_note;

  -- 6. Saved searches
  INSERT INTO public.saved_searches (id, user_id, label, query, listing_type, category_id, max_price) VALUES
    ('77777777-7777-4777-8777-777777777701', u_youssef, 'Free Textbooks', 'Calculus', 'DONATE', (SELECT id FROM public.categories WHERE slug = 'textbooks'), 0),
    ('77777777-7777-4777-8777-777777777702', u_youssef, 'Calculators under 500 EGP', 'Calculator', 'SELL', (SELECT id FROM public.categories WHERE slug = 'electronics'), 500),
    ('77777777-7777-4777-8777-777777777703', u_nourhan, 'Swap Drafting Kits', 'Drafting', 'SWAP', (SELECT id FROM public.categories WHERE slug = 'school-supplies'), NULL),
    ('77777777-7777-4777-8777-777777777704', u_mariam, 'All Free Campus Donations', NULL, 'DONATE', NULL, 0)
  ON CONFLICT (id) DO UPDATE SET
    label = EXCLUDED.label,
    query = EXCLUDED.query,
    category_id = EXCLUDED.category_id,
    max_price = EXCLUDED.max_price;
END $$;
