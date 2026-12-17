-- ============================================================================
-- WE-Swap Complete Production Demo Seeder
-- Safe to run on both Local Supabase (`npx supabase db reset`) AND
-- Supabase Cloud (paste & run in SQL Editor after `setup-production.sql`).
--
-- Demo Login Credentials (all accounts use the same password):
--   Password:  WeSwapDemo123!
--   Admin:     admin@university.edu       (Maya Al-Mansoor - Campus Admin)
--   Students:  alex.chen@university.edu   (Alex Chen)
--              sara.patel@university.edu  (Sara Patel)
--              omar.hassan@university.edu (Omar Hassan)
--              lena.kim@university.edu    (Lena Kim)
--              david.brooks@university.edu(David Brooks)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Ensure Categories Exist
INSERT INTO public.categories (name, slug, avg_weight_kg, avg_value_usd) VALUES
  ('Electronics', 'electronics', 0.50, 150.00),
  ('Textbooks', 'textbooks', 1.20, 80.00),
  ('Furniture', 'furniture', 15.00, 200.00),
  ('Clothing', 'clothing', 0.30, 25.00),
  ('Kitchen & Dining', 'kitchen-dining', 2.00, 40.00),
  ('Sports & Outdoors', 'sports-outdoors', 1.50, 60.00),
  ('School Supplies', 'school-supplies', 0.20, 15.00),
  ('Home Decor', 'home-decor', 1.00, 35.00),
  ('Musical Instruments', 'musical-instruments', 3.00, 300.00),
  ('Other', 'other', 1.00, 20.00)
ON CONFLICT (slug) DO NOTHING;

-- 2. Seed Auth Users + Profiles (Idempotent)
DO $$
DECLARE
  v_pass TEXT := crypt('WeSwapDemo123!', gen_salt('bf'));
  u_admin UUID := '11111111-1111-4111-8111-111111111101';
  u_alex  UUID := '11111111-1111-4111-8111-111111111102';
  u_sara  UUID := '11111111-1111-4111-8111-111111111103';
  u_omar  UUID := '11111111-1111-4111-8111-111111111104';
  u_lena  UUID := '11111111-1111-4111-8111-111111111105';
  u_david UUID := '11111111-1111-4111-8111-111111111106';

  c_elec   INT;
  c_books  INT;
  c_furn   INT;
  c_cloth  INT;
  c_kitch  INT;
  c_sport  INT;
  c_supp   INT;
  c_decor  INT;
  c_music  INT;

  -- Deterministic listing IDs
  l_01 UUID := '22222222-2222-4222-8222-222222222201';
  l_02 UUID := '22222222-2222-4222-8222-222222222202';
  l_03 UUID := '22222222-2222-4222-8222-222222222203';
  l_04 UUID := '22222222-2222-4222-8222-222222222204';
  l_05 UUID := '22222222-2222-4222-8222-222222222205';
  l_06 UUID := '22222222-2222-4222-8222-222222222206';
  l_07 UUID := '22222222-2222-4222-8222-222222222207';
  l_08 UUID := '22222222-2222-4222-8222-222222222208';
  l_09 UUID := '22222222-2222-4222-8222-222222222209';
  l_10 UUID := '22222222-2222-4222-8222-222222222210';
  l_11 UUID := '22222222-2222-4222-8222-222222222211';
  l_12 UUID := '22222222-2222-4222-8222-222222222212';
  l_13 UUID := '22222222-2222-4222-8222-222222222213';
  l_14 UUID := '22222222-2222-4222-8222-222222222214';
  l_15 UUID := '22222222-2222-4222-8222-222222222215';
  l_16 UUID := '22222222-2222-4222-8222-222222222216';
  l_17 UUID := '22222222-2222-4222-8222-222222222217';
  l_18 UUID := '22222222-2222-4222-8222-222222222218';

  conv_1 UUID := '33333333-3333-4333-8333-333333333301';
  conv_2 UUID := '33333333-3333-4333-8333-333333333302';
  conv_3 UUID := '33333333-3333-4333-8333-333333333303';
BEGIN
  -- Insert into auth.users (triggers handle_new_user automatically)
  -- Important: GoTrue requires non-NULL empty strings for token/change columns
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password,
    email_confirmed_at, confirmation_token, recovery_token,
    email_change_token_new, email_change, email_change_token_current,
    reauthentication_token, phone_change, phone_change_token,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) VALUES
    (u_admin, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@university.edu', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Maya Al-Mansoor"}', NOW() - INTERVAL '45 days', NOW()),
    (u_alex,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'alex.chen@university.edu', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Alex Chen"}', NOW() - INTERVAL '32 days', NOW()),
    (u_sara,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'sara.patel@university.edu', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Sara Patel"}', NOW() - INTERVAL '28 days', NOW()),
    (u_omar,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'omar.hassan@university.edu', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Omar Hassan"}', NOW() - INTERVAL '20 days', NOW()),
    (u_lena,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'lena.kim@university.edu', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Lena Kim"}', NOW() - INTERVAL '14 days', NOW()),
    (u_david, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'david.brooks@university.edu', v_pass, NOW(), '', '', '', '', '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"David Brooks"}', NOW() - INTERVAL '9 days', NOW())
  ON CONFLICT (id) DO UPDATE SET
    confirmation_token = COALESCE(auth.users.confirmation_token, ''),
    recovery_token = COALESCE(auth.users.recovery_token, ''),
    email_change_token_new = COALESCE(auth.users.email_change_token_new, ''),
    email_change = COALESCE(auth.users.email_change, ''),
    email_change_token_current = COALESCE(auth.users.email_change_token_current, ''),
    reauthentication_token = COALESCE(auth.users.reauthentication_token, ''),
    phone_change = COALESCE(auth.users.phone_change, ''),
    phone_change_token = COALESCE(auth.users.phone_change_token, '');

  -- Ensure email identities exist for seeded accounts
  INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  SELECT
    u.id,
    u.id,
    u.id::text,
    jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
    'email',
    NOW(),
    NOW(),
    NOW()
  FROM auth.users u
  WHERE u.id IN (u_admin, u_alex, u_sara, u_omar, u_lena, u_david)
  ON CONFLICT (provider_id, provider) DO NOTHING;

  -- Upsert rich profile metadata
  INSERT INTO public.profiles (id, full_name, university_email, phone_number, campus_location, bio, role, is_verified, is_banned) VALUES
    (u_admin, 'Maya Al-Mansoor', 'admin@university.edu', '+15551001001', 'Library', 'Sustainability Lead & Campus Circular Economy Coordinator.', 'ADMIN', true, false),
    (u_alex,  'Alex Chen', 'alex.chen@university.edu', '+15551001002', 'Auditorium', 'CS Junior • Always happy to trade textbooks and tech accessories.', 'STUDENT', true, false),
    (u_sara,  'Sara Patel', 'sara.patel@university.edu', '+15551001003', 'Grab and Go', 'Biology Senior • Graduating soon and passing on lab gear & dorm items!', 'STUDENT', true, false),
    (u_omar,  'Omar Hassan', 'omar.hassan@university.edu', '+15551001004', 'Football court', 'Mechanical Engineering • CAD, cycling, and zero-waste campus advocate.', 'STUDENT', true, false),
    (u_lena,  'Lena Kim', 'lena.kim@university.edu', '+15551001005', 'Relish', 'Architecture Sophomore • Studio supplies, lighting, and dorm decor.', 'STUDENT', true, false),
    (u_david, 'David Brooks', 'david.brooks@university.edu', '+15551001006', 'Paddle court', 'Physics Junior • Music, fitness gear, and STEM study guides.', 'STUDENT', true, false)
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    phone_number = EXCLUDED.phone_number,
    campus_location = EXCLUDED.campus_location,
    bio = EXCLUDED.bio,
    role = EXCLUDED.role,
    is_verified = EXCLUDED.is_verified;

  -- Lookup Category IDs dynamically
  SELECT id INTO c_elec  FROM public.categories WHERE slug = 'electronics';
  SELECT id INTO c_books FROM public.categories WHERE slug = 'textbooks';
  SELECT id INTO c_furn  FROM public.categories WHERE slug = 'furniture';
  SELECT id INTO c_cloth FROM public.categories WHERE slug = 'clothing';
  SELECT id INTO c_kitch FROM public.categories WHERE slug = 'kitchen-dining';
  SELECT id INTO c_sport FROM public.categories WHERE slug = 'sports-outdoors';
  SELECT id INTO c_supp  FROM public.categories WHERE slug = 'school-supplies';
  SELECT id INTO c_decor FROM public.categories WHERE slug = 'home-decor';
  SELECT id INTO c_music FROM public.categories WHERE slug = 'musical-instruments';

  -- 3. Seed 18 Realistic Campus Listings (12 AVAILABLE + 6 COMPLETED for Impact Engine!)
  INSERT INTO public.listings (
    id, user_id, category_id, title, description, listing_type, condition,
    price, swap_preference, images, campus_spot, status, views_count, created_at
  ) VALUES
    -- ACTIVE SWAP LISTINGS
    (l_01, u_alex, c_books, 'Stewart Calculus 8th Edition (Hardcover)',
     'Clean copy with zero torn pages and minimal pencil notes in chapters 1-3. Includes formula cheat-sheet card. Saved me through Calc I & II!',
     'SWAP', 'LIKE_NEW', 0.00, 'Linear Algebra textbook (Lay) or TI-84 calculator',
     ARRAY['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80'],
     'Library', 'AVAILABLE', 42, NOW() - INTERVAL '2 hours'),

    (l_02, u_david, c_elec, 'Sony WH-1000XM4 Wireless Noise-Canceling Headphones',
     'Amazing for quiet library study sessions. Battery still holds 28+ hours. Comes with original hard travel case and USB-C charging cable.',
     'SWAP', 'LIKE_NEW', 0.00, 'Mechanical keyboard (compact 75%) or 24-inch external monitor',
     ARRAY['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80'],
     'Auditorium', 'AVAILABLE', 67, NOW() - INTERVAL '5 hours'),

    (l_03, u_lena, c_supp, 'Complete Architecture Drafting & Sketching Kit',
     'Includes aluminum scale ruler, Staedtler technical pens, compass set, and A3 carrying tube. Lightly used for one studio semester.',
     'SWAP', 'GOOD', 0.00, 'Desk lamp, warm LED string lights, or indoor potted plants',
     ARRAY['https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80'],
     'Relish', 'AVAILABLE', 29, NOW() - INTERVAL '1 day'),

    (l_04, u_omar, c_sport, 'Campus Commuter Hybrid Bike + U-Lock',
     'Lightweight 7-speed campus bike with freshly tuned brakes and a heavy-duty Kryptonite U-lock. Great for getting across campus in 5 minutes.',
     'SWAP', 'GOOD', 0.00, 'Acoustic guitar or compact mini-fridge for dorm',
     ARRAY['https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80'],
     'Football court', 'AVAILABLE', 88, NOW() - INTERVAL '2 days'),

    -- ACTIVE FREE DONATIONS
    (l_05, u_sara, c_cloth, 'Chemistry Lab Coat (Size M) + Safety Goggles',
     'Graduating this semester and passing these along for free to a freshman taking Chem 101! Freshly laundered, zero stains.',
     'DONATE', 'LIKE_NEW', 0.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=900&q=80'],
     'Grab and Go', 'AVAILABLE', 53, NOW() - INTERVAL '3 hours'),

    (l_06, u_sara, c_books, 'Organic Chemistry Molecular Model Kit + Study Guide',
     'Complete 240-piece ball-and-stick model kit in original box. Huge lifesaver for stereochemistry exams. Free to any student who needs it!',
     'DONATE', 'GOOD', 0.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=900&q=80'],
     'Library', 'AVAILABLE', 39, NOW() - INTERVAL '8 hours'),

    (l_07, u_lena, c_decor, 'Minimalist Warm LED Architect Desk Lamp',
     'Adjustable metal arm with 3 brightness modes and warm study light. Moving out of dorms next week so giving it away free.',
     'DONATE', 'LIKE_NEW', 0.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80'],
     'Relish', 'AVAILABLE', 61, NOW() - INTERVAL '1 day'),

    (l_08, u_admin, c_supp, 'Bundle of 6 Unused Grid Notebooks & Highlighters',
     'Leftover supplies from our student sustainability orientation. Brand new A5 dot-grid notebooks and pastel highlighters.',
     'DONATE', 'NEW', 0.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=900&q=80'],
     'Grab and Go', 'AVAILABLE', 34, NOW() - INTERVAL '2 days'),

    -- ACTIVE FOR SALE LISTINGS
    (l_09, u_alex, c_elec, 'TI-84 Plus CE Color Graphing Calculator',
     'Approved for all campus math & engineering exams. Screen is scratch-free and includes charging cable and slide cover.',
     'SELL', 'LIKE_NEW', 45.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80'],
     'Auditorium', 'AVAILABLE', 74, NOW() - INTERVAL '4 hours'),

    (l_10, u_omar, c_kitch, 'Stainless Steel Rapid-Boil Electric Kettle (1.7L)',
     'Boils water for tea, coffee, or ramen in under 2 minutes. Auto shut-off safety feature (dorm-approved).',
     'SELL', 'GOOD', 12.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=900&q=80'],
     'Football court', 'AVAILABLE', 46, NOW() - INTERVAL '12 hours'),

    (l_11, u_david, c_music, 'Yamaha FG800 Acoustic Guitar + Padded Gig Bag',
     'Rich warm sound, recently restrung with Elixir light strings. Comes with capo, tuner, and padded backpack gig bag.',
     'SELL', 'LIKE_NEW', 95.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=900&q=80'],
     'Paddle court', 'AVAILABLE', 58, NOW() - INTERVAL '1 day'),

    (l_12, u_alex, c_books, 'Introduction to Algorithms (CLRS 4th Edition)',
     'Essential CS algorithms reference. Crisp spine, no highlighting inside. Retails for $95+ at the campus bookstore.',
     'SELL', 'LIKE_NEW', 22.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80'],
     'Library', 'AVAILABLE', 64, NOW() - INTERVAL '3 days'),

    -- COMPLETED LISTINGS (Powering Impact Dashboard, Hall of Fame & Badges!)
    (l_13, u_alex, c_elec, 'Aluminum Ergonomic Laptop Stand + USB-C Hub',
     'Used for one semester in the engineering lab.',
     'SWAP', 'LIKE_NEW', 0.00, 'Python Data Science book',
     ARRAY['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80'],
     'Auditorium', 'AVAILABLE', 31, NOW() - INTERVAL '12 days'),

    (l_14, u_sara, c_furn, 'Ergonomic Mesh Study Chair (Black)',
     'Comfortable lumbar support dorm desk chair, passed to a sophomore.',
     'DONATE', 'GOOD', 0.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=80'],
     'Grab and Go', 'AVAILABLE', 52, NOW() - INTERVAL '10 days'),

    (l_15, u_omar, c_sport, 'Non-Slip Yoga Mat & Resistance Band Set',
     'Sanitized and barely used.',
     'DONATE', 'LIKE_NEW', 0.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80'],
     'Paddle court', 'AVAILABLE', 25, NOW() - INTERVAL '8 days'),

    (l_16, u_lena, c_kitch, 'Compact French Press Coffee Maker',
     'Glass 1L French press for dorm mornings.',
     'SELL', 'LIKE_NEW', 8.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80'],
     'Relish', 'AVAILABLE', 19, NOW() - INTERVAL '7 days'),

    (l_17, u_alex, c_books, 'University Physics with Modern Physics (15th Ed)',
     'Hardcover physics textbook exchanged with another junior.',
     'SWAP', 'GOOD', 0.00, 'Discrete Math textbook',
     ARRAY['https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80'],
     'Library', 'AVAILABLE', 44, NOW() - INTERVAL '6 days'),

    (l_18, u_david, c_elec, 'Keychron K2 Wireless Mechanical Keyboard',
     'Tactile brown switches, Mac/Windows compatible.',
     'SELL', 'LIKE_NEW', 45.00, NULL,
     ARRAY['https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=80'],
     'Auditorium', 'AVAILABLE', 63, NOW() - INTERVAL '4 days')
  ON CONFLICT (id) DO NOTHING;

  -- Mark l_13..l_18 as COMPLETED so the PostgreSQL sustainability trigger automatically populates transaction_impact_logs!
  UPDATE public.listings
  SET status = 'COMPLETED', updated_at = NOW() - INTERVAL '2 days'
  WHERE id IN (l_13, l_14, l_15, l_16, l_17, l_18)
    AND status != 'COMPLETED';

  -- 4. Seed Conversations & Realtime Messages
  INSERT INTO public.conversations (id, listing_id, buyer_id, seller_id, created_at) VALUES
    (conv_1, l_01, u_sara, u_alex, NOW() - INTERVAL '1 hour'),
    (conv_2, l_05, u_omar, u_sara, NOW() - INTERVAL '2 hours'),
    (conv_3, l_09, u_lena, u_alex, NOW() - INTERVAL '3 hours')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.messages (id, conversation_id, sender_id, content, created_at) VALUES
    ('44444444-4444-4444-8444-444444444401', conv_1, u_sara, 'Hey Alex! I have Lay Linear Algebra 5th Ed in great shape. Would you like to swap for Stewart Calculus?', NOW() - INTERVAL '55 minutes'),
    ('44444444-4444-4444-8444-444444444402', conv_1, u_alex, 'That would be awesome! Saves us both over $80 this semester 🙌', NOW() - INTERVAL '48 minutes'),
    ('44444444-4444-4444-8444-444444444403', conv_1, u_alex, '📍 Safe Meetup Proposal: Let''s meet at Library (Today, 3:00 PM). Does that work for you?', NOW() - INTERVAL '45 minutes'),
    ('44444444-4444-4444-8444-444444444404', conv_2, u_omar, 'Hi Sara! Is the Chemistry Lab Coat still available? My brother is starting Chem 101 next week.', NOW() - INTERVAL '2 hours'),
    ('44444444-4444-4444-8444-444444444405', conv_2, u_sara, 'Yes! It is freshly washed and ready. I can meet at Grab and Go after my 2 PM lab.', NOW() - INTERVAL '1 hour 40 minutes'),
    ('44444444-4444-4444-8444-444444444406', conv_3, u_lena, 'Hi! Is the TI-84 Plus CE still available for $45?', NOW() - INTERVAL '3 hours')
  ON CONFLICT (id) DO NOTHING;

  -- 5. Seed Moderation Reports & Admin Audit Logs
  INSERT INTO public.listing_reports (id, listing_id, reporter_id, reason, status, created_at) VALUES
    ('55555555-5555-4555-8555-555555555501', l_04, u_david, 'Please confirm the bike frame size and whether the campus registration sticker is included.', 'PENDING', NOW() - INTERVAL '5 hours'),
    ('55555555-5555-4555-8555-555555555502', l_12, u_omar, 'Checking if this is the international edition or US hardcover edition.', 'DISMISSED', NOW() - INTERVAL '2 days')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.admin_audit_logs (id, admin_id, action, target_entity_type, target_entity_id, reason_note, created_at) VALUES
    ('66666666-6666-4666-8666-666666666601', u_admin, 'VERIFY_USER', 'USER', u_alex, 'Verified active .edu student enrollment', NOW() - INTERVAL '10 days'),
    ('66666666-6666-4666-8666-666666666602', u_admin, 'VERIFY_USER', 'USER', u_sara, 'Verified senior student account', NOW() - INTERVAL '8 days'),
    ('66666666-6666-4666-8666-666666666603', u_admin, 'DISMISS_REPORT', 'REPORT', '55555555-5555-4555-8555-555555555502', 'Confirmed authentic US 4th edition hardcover', NOW() - INTERVAL '2 days')
  ON CONFLICT (id) DO NOTHING;

  -- 6. Seed Saved Search Alerts
  INSERT INTO public.saved_searches (id, user_id, label, query, listing_type, category_id, max_price) VALUES
    ('77777777-7777-4777-8777-777777777701', u_alex, 'Free Textbooks', 'Calculus', 'DONATE', c_books, 0),
    ('77777777-7777-4777-8777-777777777702', u_alex, 'Electronics Under $50', NULL, 'SELL', c_elec, 50),
    ('77777777-7777-4777-8777-777777777703', u_sara, 'Swap Dorm Lamps', 'Lamp', 'SWAP', c_decor, NULL),
    ('77777777-7777-4777-8777-777777777704', u_admin, 'All Free Campus Donations', NULL, 'DONATE', NULL, 0)
  ON CONFLICT (id) DO NOTHING;
END $$;
