-- Aligns the database with the written report. Safe to re-run.

-- 1. Only @sutech.edu.eg addresses can register. Enforced here so that calling
--    the Supabase API directly cannot skip the checks on the site.
--    Accounts that already exist are not affected.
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

-- 2. Retail values in EGP. avg_value_usd keeps its original column name so the
--    site keeps working whether this runs before or after a deploy.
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

COMMENT ON COLUMN public.categories.avg_value_usd IS 'Average retail value in EGP (name kept from an earlier version)';

-- 3. Pickup zone names
ALTER TABLE public.listings ALTER COLUMN campus_spot SET DEFAULT 'Library';

UPDATE public.listings
SET campus_spot = replace(replace(campus_spot, 'Varities', 'Varieties'), 'Sandwitch', 'Sandwich')
WHERE campus_spot LIKE '%Varities%' OR campus_spot LIKE '%Sandwitch%';

UPDATE public.profiles
SET campus_location = replace(replace(campus_location, 'Varities', 'Varieties'), 'Sandwitch', 'Sandwich')
WHERE campus_location LIKE '%Varities%' OR campus_location LIKE '%Sandwitch%';
