-- ============================================================================
-- CAPTURES BY VAMSHI — Complete Supabase PostgreSQL Schema + RLS Policies
-- ============================================================================
-- Run this SQL in your Supabase SQL Editor when migrating from local SQLite
-- to cloud Supabase PostgreSQL + Supabase Auth + Supabase Storage.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. ADMIN PROFILES (Linked to Supabase Auth users or RBAC roles)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT 'Vamshi Teja',
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  avatar_url TEXT,
  bio TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PORTFOLIO CATEGORIES
CREATE TABLE IF NOT EXISTS public.portfolio_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PORTFOLIO IMAGES
CREATE TABLE IF NOT EXISTS public.portfolio_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.portfolio_categories(id) ON DELETE SET NULL,
  category_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  caption TEXT DEFAULT '',
  image_url TEXT NOT NULL,
  storage_path TEXT,
  aspect_ratio TEXT DEFAULT 'portrait',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. VIDEOS / FILMS
CREATE TABLE IF NOT EXISTS public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT NOT NULL CHECK (category IN (
    'Wedding Films',
    'Pre-Wedding Films',
    'Cinematic Highlights',
    'Event Films',
    'Short Video Reels'
  )),
  source_type TEXT NOT NULL CHECK (source_type IN ('upload', 'external')),
  video_url TEXT NOT NULL,
  storage_path TEXT,
  thumbnail_url TEXT NOT NULL,
  duration TEXT DEFAULT '03:45',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. SERVICES
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  starting_price NUMERIC(12,2) NOT NULL CHECK (starting_price >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  package_details TEXT NOT NULL,
  duration TEXT NOT NULL,
  deliverables TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. BOOKINGS
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  service_title TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_location TEXT NOT NULL,
  event_type TEXT NOT NULL,
  estimated_budget TEXT NOT NULL,
  additional_requirements TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN (
    'New', 'Pending', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'
  )),
  admin_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. CONTACT MESSAGES
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  subject TEXT DEFAULT 'Studio Enquiry',
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. TESTIMONIALS
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  event_type TEXT NOT NULL,
  location TEXT DEFAULT '',
  quote TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  avatar_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. WEBSITE SETTINGS (Single row key-value JSON or structured columns)
CREATE TABLE IF NOT EXISTS public.website_settings (
  id TEXT PRIMARY KEY DEFAULT 'studio_default',
  brand_name TEXT NOT NULL DEFAULT 'CAPTURES BY VAMSHI',
  photographer_name TEXT NOT NULL DEFAULT 'Vamshi Teja',
  tagline TEXT NOT NULL DEFAULT 'Every Frame Has a Story.',
  hero_headline TEXT NOT NULL DEFAULT 'Every Frame Has a Story.',
  hero_subtitle TEXT NOT NULL DEFAULT 'Preserving emotions. Capturing timeless memories.',
  hero_image_url TEXT NOT NULL,
  hero_video_url TEXT DEFAULT '',
  phone TEXT NOT NULL DEFAULT '7730868335',
  email TEXT NOT NULL DEFAULT 'kommuvamshi4@gmail.com',
  whatsapp_number TEXT NOT NULL DEFAULT '917730868335',
  whatsapp_prefill TEXT NOT NULL DEFAULT 'Hello Vamshi Teja, I would like to enquire about photography & cinematography services at CAPTURES BY VAMSHI.',
  business_location TEXT NOT NULL DEFAULT 'Hyderabad, Telangana, India — Available Worldwide',
  instagram_url TEXT DEFAULT 'https://instagram.com/capturesbyvamshi',
  youtube_url TEXT DEFAULT 'https://youtube.com/@capturesbyvamshi',
  facebook_url TEXT DEFAULT '',
  pinterest_url TEXT DEFAULT '',
  footer_text TEXT NOT NULL DEFAULT 'Crafting timeless editorial photography and cinema for discerning couples and creators.',
  about_profile_image TEXT NOT NULL,
  about_intro TEXT NOT NULL,
  about_journey TEXT NOT NULL,
  about_vision TEXT NOT NULL,
  about_philosophy TEXT NOT NULL,
  about_experience TEXT NOT NULL,
  about_achievements TEXT NOT NULL,
  about_style TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- HELPER FUNCTION FOR ADMIN ROLE CHECK
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_studio_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE auth_user_id = auth.uid()
      AND role IN ('admin', 'super_admin')
  );
$$;

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

-- Public read policies (ONLY published / active content)
CREATE POLICY "Public reads active categories" ON public.portfolio_categories
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Public reads published images" ON public.portfolio_images
  FOR SELECT USING (is_published = TRUE);

CREATE POLICY "Public reads published videos" ON public.videos
  FOR SELECT USING (is_published = TRUE);

CREATE POLICY "Public reads active services" ON public.services
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Public reads published testimonials" ON public.testimonials
  FOR SELECT USING (is_published = TRUE);

CREATE POLICY "Public reads website settings" ON public.website_settings
  FOR SELECT USING (TRUE);

-- Public insert policies for bookings & contact messages
CREATE POLICY "Public submits booking" ON public.bookings
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Public submits contact message" ON public.contact_messages
  FOR INSERT WITH CHECK (TRUE);

-- Admin full-access policies
CREATE POLICY "Admins manage admin_profiles" ON public.admin_profiles
  FOR ALL USING (public.is_studio_admin()) WITH CHECK (public.is_studio_admin());

CREATE POLICY "Admins manage categories" ON public.portfolio_categories
  FOR ALL USING (public.is_studio_admin()) WITH CHECK (public.is_studio_admin());

CREATE POLICY "Admins manage images" ON public.portfolio_images
  FOR ALL USING (public.is_studio_admin()) WITH CHECK (public.is_studio_admin());

CREATE POLICY "Admins manage videos" ON public.videos
  FOR ALL USING (public.is_studio_admin()) WITH CHECK (public.is_studio_admin());

CREATE POLICY "Admins manage services" ON public.services
  FOR ALL USING (public.is_studio_admin()) WITH CHECK (public.is_studio_admin());

CREATE POLICY "Admins manage bookings" ON public.bookings
  FOR ALL USING (public.is_studio_admin()) WITH CHECK (public.is_studio_admin());

CREATE POLICY "Admins manage messages" ON public.contact_messages
  FOR ALL USING (public.is_studio_admin()) WITH CHECK (public.is_studio_admin());

CREATE POLICY "Admins manage testimonials" ON public.testimonials
  FOR ALL USING (public.is_studio_admin()) WITH CHECK (public.is_studio_admin());

CREATE POLICY "Admins manage website_settings" ON public.website_settings
  FOR ALL USING (public.is_studio_admin()) WITH CHECK (public.is_studio_admin());

-- ============================================================================
-- SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('studio-images', 'studio-images', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('studio-videos', 'studio-videos', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read studio-images" ON storage.objects
  FOR SELECT USING (bucket_id IN ('studio-images', 'studio-videos'));

CREATE POLICY "Admin upload/modify studio media" ON storage.objects
  FOR ALL USING (bucket_id IN ('studio-images', 'studio-videos') AND public.is_studio_admin())
  WITH CHECK (bucket_id IN ('studio-images', 'studio-videos') AND public.is_studio_admin());
