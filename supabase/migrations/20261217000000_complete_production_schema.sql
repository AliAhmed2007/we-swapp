-- ============================================================================
-- WE-Swap Complete Production Schema Migration
-- Adds: admin governance, audit logs, saved searches, view counter RPC,
--       storage bucket provisioning, improved impact trigger, and RLS policies.
-- ============================================================================

-- 1. Extend profiles with role, ban status, verification, and bio
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'STUDENT' CHECK (role IN ('STUDENT', 'ADMIN')),
  ADD COLUMN IF NOT EXISTS is_banned BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS bio TEXT;

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_banned ON public.profiles(is_banned);

-- 2. Admin Action Enum & Immutable Audit Logs
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'admin_action_type') THEN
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
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action public.admin_action_type NOT NULL,
  target_entity_type TEXT NOT NULL CHECK (target_entity_type IN ('USER', 'LISTING', 'REPORT')),
  target_entity_id UUID NOT NULL,
  reason_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_logs_target ON public.admin_audit_logs(target_entity_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created ON public.admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_logs_admin ON public.admin_audit_logs(admin_id);

-- 3. Saved Searches (Phase 4: Saved Search Alerts)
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

CREATE INDEX IF NOT EXISTS idx_saved_searches_user ON public.saved_searches(user_id);

-- 4. Ensure listing-images storage bucket exists (for fresh Supabase Cloud deploys)
INSERT INTO storage.buckets (id, name, public)
VALUES ('listing-images', 'listing-images', true)
ON CONFLICT (id) DO NOTHING;

-- 5. Update handle_new_user trigger to also store phone_number / campus_location if provided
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

-- 6. Improved Sustainability Impact Trigger (prevents duplicates & matches spec formulas)
CREATE OR REPLACE FUNCTION public.log_transaction_impact()
RETURNS TRIGGER AS $$
DECLARE
  v_category_weight NUMERIC(6,2);
  v_category_value NUMERIC(10,2);
  v_savings NUMERIC(10,2);
BEGIN
  IF NEW.status = 'COMPLETED' AND (OLD.status IS NULL OR OLD.status != 'COMPLETED') THEN
    -- Prevent duplicate impact logs for the same listing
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
      listing_id,
      seller_id,
      category_id,
      transaction_type,
      waste_diverted_kg,
      money_saved_estimated,
      completed_at
    ) VALUES (
      NEW.id,
      NEW.user_id,
      NEW.category_id,
      NEW.listing_type,
      v_category_weight,
      v_savings,
      NOW()
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Helper RPC to increment listing views safely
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

GRANT EXECUTE ON FUNCTION public.increment_listing_views(UUID) TO anon, authenticated;

-- 8. Helper function to check if current user is an admin (avoids RLS recursion)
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

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- 9. Grants for new tables
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_audit_logs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_searches TO authenticated;

-- 10. Row Level Security (RLS) Policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_impact_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Categories policies
DROP POLICY IF EXISTS "Categories are viewable by everyone" ON public.categories;
CREATE POLICY "Categories are viewable by everyone"
  ON public.categories FOR SELECT
  USING (true);

-- Listings policies
DROP POLICY IF EXISTS "Listings are viewable by everyone" ON public.listings;
CREATE POLICY "Listings are viewable by everyone"
  ON public.listings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated non-banned users can create listings" ON public.listings;
CREATE POLICY "Authenticated non-banned users can create listings"
  ON public.listings FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_banned = true)
  );

DROP POLICY IF EXISTS "Owners and admins can update listings" ON public.listings;
CREATE POLICY "Owners and admins can update listings"
  ON public.listings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Owners and admins can delete listings" ON public.listings;
CREATE POLICY "Owners and admins can delete listings"
  ON public.listings FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

-- Conversations policies
DROP POLICY IF EXISTS "Participants can view conversations" ON public.conversations;
CREATE POLICY "Participants can view conversations"
  ON public.conversations FOR SELECT
  TO authenticated
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated users can start conversations" ON public.conversations;
CREATE POLICY "Authenticated users can start conversations"
  ON public.conversations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = buyer_id);

-- Messages policies
DROP POLICY IF EXISTS "Conversation participants can view messages" ON public.messages;
CREATE POLICY "Conversation participants can view messages"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Conversation participants can send messages" ON public.messages;
CREATE POLICY "Conversation participants can send messages"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
  );

-- Impact logs policies
DROP POLICY IF EXISTS "Impact logs are publicly readable" ON public.transaction_impact_logs;
CREATE POLICY "Impact logs are publicly readable"
  ON public.transaction_impact_logs FOR SELECT
  USING (true);

-- Listing reports policies
DROP POLICY IF EXISTS "Users can create reports" ON public.listing_reports;
CREATE POLICY "Users can create reports"
  ON public.listing_reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "Admins and reporters can view reports" ON public.listing_reports;
CREATE POLICY "Admins and reporters can view reports"
  ON public.listing_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = reporter_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins can update reports" ON public.listing_reports;
CREATE POLICY "Admins can update reports"
  ON public.listing_reports FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- Admin audit logs policies
DROP POLICY IF EXISTS "Admins can view audit logs" ON public.admin_audit_logs;
CREATE POLICY "Admins can view audit logs"
  ON public.admin_audit_logs FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.admin_audit_logs;
CREATE POLICY "Admins can insert audit logs"
  ON public.admin_audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin() AND auth.uid() = admin_id);

-- Saved searches policies
DROP POLICY IF EXISTS "Users can manage own saved searches" ON public.saved_searches;
CREATE POLICY "Users can manage own saved searches"
  ON public.saved_searches FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
