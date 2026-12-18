# Free Production Deployment Guide (Supabase Cloud + Vercel)

Deploy **We-Swap** for free so your university demo group can access it from any phone or laptop.

---

## Step 1: Create a Free Supabase Cloud Project (Database + Auth + Storage + Realtime)

1. Go to [supabase.com](https://supabase.com) and sign in (GitHub sign-in is fastest).
2. Click **New Project** → choose a name (e.g., `we-swap-campus`), set a strong database password, select the region closest to your university, and click **Create new project** (Free Tier is $0/month).
3. Wait ~1 minute for provisioning to finish.
4. Open **SQL Editor** in the left sidebar → click **New query**.
5. Copy the entire contents of `supabase/setup-production.sql` from this repository, paste it into the SQL Editor, and click **Run**.
   - This creates all tables, enums, indexes, categories, the `listing-images` public storage bucket, Realtime publication on `messages`, the sustainability impact trigger, and Row Level Security (RLS) policies in one shot.
6. **(Recommended for Demo!)** Open a second **New query** in the SQL Editor, paste the entire contents of `supabase/seed.sql`, and click **Run**.
   - This populates 6 realistic campus accounts (including an Admin account), 21 listings across Swap / Free / Sale, completed sustainability impact metrics, Hall of Fame leaders, sample chat threads, saved searches, and admin moderation/audit logs.
   - Demo login password for all seeded accounts: `WeSwapDemo123!` (Admin: `demo.mariam@sutech.edu.eg`, Student: `demo.youssef@sutech.edu.eg`). This password is public in the repo, so change it on any public site, especially for the admin account.
7. Go to **Authentication → Providers → Email**:
   - For a smooth university demo where students can sign up and immediately post items without waiting for confirmation emails, you can temporarily toggle **Confirm email** OFF (you can turn it back on anytime).
7. Go to **Project Settings → API** and copy:
   - **Project URL** (`https://xxxxx.supabase.co`)
   - **anon public** key

---

## Step 2: Push Your Code to GitHub

If the project is not yet on GitHub:

```bash
git init
git add .
git commit -m "Complete WE-Swap production features"
git branch -M main
git remote add origin https://github.com/<your-username>/we-swap.git
git push -u origin main
```

> Make sure `.env.local` is NOT committed (it is already in `.gitignore`).

---

## Step 3: Deploy for Free on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub (Hobby plan is $0/month).
2. Click **Add New… → Project** and import your `we-swap` GitHub repository.
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase `anon public` key
   - `NEXT_PUBLIC_SITE_URL` = `https://<your-project>.vercel.app` (you can add or update this after the first deploy)
4. Click **Deploy**. Vercel will build and publish your live URL in ~1–2 minutes!

---

## Step 4: Configure Supabase Auth Redirect URL

1. In Supabase Dashboard → **Authentication → URL Configuration**:
   - Set **Site URL** to your live Vercel URL (`https://<your-project>.vercel.app`).
   - Under **Redirect URLs**, add `https://<your-project>.vercel.app/**`.

---

## Step 5: Promote Your Account to Campus Admin

1. Open your live Vercel URL and register your own account on `/register`.
2. In Supabase **SQL Editor**, run:

```sql
UPDATE public.profiles
SET role = 'ADMIN'
WHERE university_email = 'your-email@sutech.edu.eg';
```

3. Refresh the app — **Admin Console** will now appear in your profile menu (`/admin`), giving you access to User Management, Listing Moderation Queue, and Audit Logs!

---

## Updating an Existing Database (EGP values, SUT emails, new demo data)

In the Supabase **SQL Editor**, run these three files in this order:

1. `supabase/migrations/20261218000000_sut_email_egp_values.sql`: only `@sutech.edu.eg` can register, category values in EGP, pickup zone spelling.
2. `supabase/seed.sql`: replaces the content of the demo accounts and demo listings.
3. `supabase/reset-to-demo-data.sql`: archives all other listings and removes their impact logs (after copying them to a private `backup` schema), so the totals match the demo data.

The last query shows the expected totals: 9 items, 7.2 kg, 2,740 EGP.
