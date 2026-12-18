-- ============================================================================
-- WE-Swap Complete One-Click Production Database Setup
-- Paste and run this entire script in your Supabase Cloud SQL Editor.
-- Safe to run on a fresh Supabase project (idempotent where possible).
-- ============================================================================

-- 1. Enums
DO $$ BEGIN
  CREATE TYPE public.listing_type AS ENUM ('SELL', 'DONATE', 'SWAP');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.listing_condition AS ENUM ('NEW', 'LIKE_NEW', 'GOOD', 'USED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.listing_status AS ENUM ('AVAILABLE', 'RESERVED', 'COMPLETED', 'ARCHIVED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.admin_action_type AS ENUM (
    'BAN_USER',
    'UNBAN_USER',
    'PROMOTE_ADMIN',
    'DEMOTE_ADMIN',
    'VERIFY_USER',
    'REMOVE_LISTING',
    'RESTORE_LISTING',
    'DISMISS_REPORT',
    'RESOLVE_REPORT'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Tables
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  university_email TEXT UNIQUE NOT NULL,
  phone_number TEXT,
  campus_location TEXT,
  bio TEXT,
  role TEXT NOT NULL DEFAULT 'STUDENT' CHECK (role IN ('STUDENT', 'ADMIN')),
  is_banned BOOLEAN NOT NULL DEFAULT false,
  is_verified BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.categories (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  avg_weight_kg NUMERIC(6, 2) DEFAULT 1.00,
  avg_value_usd NUMERIC(10, 2) DEFAULT 15.00
);

CREATE TABLE IF NOT EXISTS public.listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category_id INT NOT NULL REFERENCES public.categories(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  listing_type public.listing_type NOT NULL,
  condition public.listing_condition NOT NULL,
  price NUMERIC(10, 2) DEFAULT 0.00,
  swap_preference TEXT,
  images TEXT[] NOT NULL DEFAULT '{}',
  campus_spot TEXT NOT NULL DEFAULT 'Library',
  status public.listing_status DEFAULT 'AVAILABLE',
  views_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_listing_conversation UNIQUE(listing_id, buyer_id, seller_id)
);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.transaction_impact_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
  seller_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  category_id INT REFERENCES public.categories(id) ON DELETE SET NULL,
  transaction_type public.listing_type NOT NULL,
  waste_diverted_kg NUMERIC(6, 2) NOT NULL,
  money_saved_estimated NUMERIC(10, 2) NOT NULL,
  completed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.listing_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  status TEXT DEFAULT 'PENDING',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action public.admin_action_type NOT NULL,
  target_entity_type TEXT NOT NULL CHECK (target_entity_type IN ('USER', 'LISTING', 'REPORT')),
  target_entity_id UUID NOT NULL,
  reason_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  query TEXT,
  listing_type public.listing_type,
  category_id INT REFERENCES public.categories(id) ON DELETE SET NULL,
  max_price NUMERIC(10, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_banned ON public.profiles(is_banned);
CREATE INDEX IF NOT EXISTS idx_listings_user_id ON public.listings(user_id);
CREATE INDEX IF NOT EXISTS idx_listings_category_id ON public.listings(category_id);
CREATE INDEX IF NOT EXISTS idx_listings_type ON public.listings(listing_type);
CREATE INDEX IF NOT EXISTS idx_listings_status ON public.listings(status);
CREATE INDEX IF NOT EXISTS idx_conversations_buyer_id ON public.conversations(buyer_id);
CREATE INDEX IF NOT EXISTS idx_conversations_seller_id ON public.conversations(seller_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at);
CREATE INDEX IF NOT EXISTS idx_admin_logs_target ON public.admin_audit_logs(target_entity_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created ON public.admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_saved_searches_user ON public.saved_searches(user_id);

-- 4. Enable Realtime on messages
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 5. Seed Categories. avg_value_usd keeps its original name but stores EGP.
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
ON CONFLICT (slug) DO UPDATE SET avg_value_usd = EXCLUDED.avg_value_usd;

-- 6. Storage Bucket & Policies
INSERT INTO storage.buckets (id, name, public)
VALUES ('listing-images', 'listing-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Authenticated users can upload" ON storage.objects;
CREATE POLICY "Authenticated users can upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'listing-images');

DROP POLICY IF EXISTS "Public read access" ON storage.objects;
CREATE POLICY "Public read access" ON storage.objects
  FOR SELECT TO PUBLIC
  USING (bucket_id = 'listing-images');

DROP POLICY IF EXISTS "Users can delete their own images" ON storage.objects;
CREATE POLICY "Users can delete their own images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'listing-images');

-- 7. Functions & Triggers
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, university_email, phone_number, campus_location)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1), 'Student'),
    NEW.email,
    NULLIF(NEW.raw_user_meta_data->>'phone_number', ''),
    NULLIF(NEW.raw_user_meta_data->>'campus_location', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Only @sutech.edu.eg addresses can register
CREATE OR REPLACE FUNCTION public.enforce_sut_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.email IS NOT DISTINCT FROM OLD.email THEN
    RETURN NEW;
  END IF;
  IF NEW.email IS NULL OR lower(NEW.email) !~ '^[^@[:space:]]+@sutech[.]edu[.]eg$' THEN
    RAISE EXCEPTION 'Only @sutech.edu.eg email addresses can register';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_sut_email ON auth.users;
CREATE TRIGGER enforce_sut_email
  BEFORE INSERT OR UPDATE OF email ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_sut_email();

CREATE OR REPLACE FUNCTION public.log_transaction_impact()
RETURNS TRIGGER AS $$
DECLARE
  v_category_weight NUMERIC(6,2);
  v_category_value NUMERIC(10,2);
  v_savings NUMERIC(10,2);
BEGIN
  IF NEW.status = 'COMPLETED' AND (OLD.status IS NULL OR OLD.status != 'COMPLETED') THEN
    IF EXISTS (SELECT 1 FROM public.transaction_impact_logs WHERE listing_id = NEW.id) THEN
      RETURN NEW;
    END IF;

    SELECT avg_weight_kg, avg_value_usd
    INTO v_category_weight, v_category_value
    FROM public.categories
    WHERE id = NEW.category_id;

    v_category_weight := COALESCE(v_category_weight, 1.00);
    v_category_value := COALESCE(v_category_value, 25.00);

    IF NEW.listing_type = 'DONATE' THEN
      v_savings := v_category_value;
    ELSIF NEW.listing_type = 'SWAP' THEN
      v_savings := ROUND(v_category_value * 1.5, 2);
    ELSIF NEW.listing_type = 'SELL' THEN
      v_savings := GREATEST(0, v_category_value - COALESCE(NEW.price, 0.00));
    ELSE
      v_savings := 0.00;
    END IF;

    INSERT INTO public.transaction_impact_logs (
      listing_id, seller_id, category_id, transaction_type,
      waste_diverted_kg, money_saved_estimated, completed_at
    ) VALUES (
      NEW.id, NEW.user_id, NEW.category_id, NEW.listing_type,
      v_category_weight, v_savings, NOW()
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_log_transaction_impact ON public.listings;
CREATE TRIGGER trigger_log_transaction_impact
  AFTER UPDATE OF status ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.log_transaction_impact();

CREATE OR REPLACE FUNCTION public.increment_listing_views(p_listing_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.listings
  SET views_count = COALESCE(views_count, 0) + 1
  WHERE id = p_listing_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'ADMIN' AND is_banned = false
  );
$$;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_listing_views(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- 8. Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_impact_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Categories are viewable by everyone" ON public.categories;
CREATE POLICY "Categories are viewable by everyone" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Listings are viewable by everyone" ON public.listings;
CREATE POLICY "Listings are viewable by everyone" ON public.listings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated non-banned users can create listings" ON public.listings;
CREATE POLICY "Authenticated non-banned users can create listings" ON public.listings FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_banned = true)
  );

DROP POLICY IF EXISTS "Owners and admins can update listings" ON public.listings;
CREATE POLICY "Owners and admins can update listings" ON public.listings FOR UPDATE
  TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Owners and admins can delete listings" ON public.listings;
CREATE POLICY "Owners and admins can delete listings" ON public.listings FOR DELETE
  TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Participants can view conversations" ON public.conversations;
CREATE POLICY "Participants can view conversations" ON public.conversations FOR SELECT
  TO authenticated USING (auth.uid() = buyer_id OR auth.uid() = seller_id OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated users can start conversations" ON public.conversations;
CREATE POLICY "Authenticated users can start conversations" ON public.conversations FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "Conversation participants can view messages" ON public.messages;
CREATE POLICY "Conversation participants can view messages" ON public.messages FOR SELECT
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    ) OR public.is_admin()
  );

DROP POLICY IF EXISTS "Conversation participants can send messages" ON public.messages;
CREATE POLICY "Conversation participants can send messages" ON public.messages FOR INSERT
  TO authenticated WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Impact logs are publicly readable" ON public.transaction_impact_logs;
CREATE POLICY "Impact logs are publicly readable" ON public.transaction_impact_logs FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can create reports" ON public.listing_reports;
CREATE POLICY "Users can create reports" ON public.listing_reports FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "Admins and reporters can view reports" ON public.listing_reports;
CREATE POLICY "Admins and reporters can view reports" ON public.listing_reports FOR SELECT
  TO authenticated USING (auth.uid() = reporter_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins can update reports" ON public.listing_reports;
CREATE POLICY "Admins can update reports" ON public.listing_reports FOR UPDATE
  TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can view audit logs" ON public.admin_audit_logs;
CREATE POLICY "Admins can view audit logs" ON public.admin_audit_logs FOR SELECT
  TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.admin_audit_logs;
CREATE POLICY "Admins can insert audit logs" ON public.admin_audit_logs FOR INSERT
  TO authenticated WITH CHECK (public.is_admin() AND auth.uid() = admin_id);

DROP POLICY IF EXISTS "Users can manage own saved searches" ON public.saved_searches;
CREATE POLICY "Users can manage own saved searches" ON public.saved_searches FOR ALL
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Tip: After signing up your first account, promote yourself to admin with:
-- UPDATE public.profiles SET role = 'ADMIN' WHERE university_email = 'your-email@sutech.edu.eg';
