-- ==============================================================================
-- MOHAMMAD MAHFOOZ CONSTRUCTION CONTRACTOR - SUPABASE DATABASE SCHEMA
-- Row-Level Security (RLS) Enabled & Production Hardened
-- Safe & Idempotent for Fresh Supabase Projects
-- ==============================================================================

-- 1. Enable Required Extensions & Schema Usage Grants
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- ==============================================================================
-- 2. TABLE: admin_users (Authorized Administrators)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT DEFAULT 'Mohammad Mahfooz',
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Helper function to verify current authenticated user is an active admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE id = auth.uid()
      AND role IN ('admin', 'superadmin')
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- Defense-in-depth trigger: block authenticated API users from changing
-- their own role, id, or created_at while allowing SQL Editor (postgres) setup.
CREATE OR REPLACE FUNCTION public.prevent_admin_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Security violation: administrators cannot modify role privileges.';
    END IF;
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Security violation: administrator id cannot be modified.';
    END IF;
    IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'Security violation: created_at cannot be modified.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.prevent_admin_privilege_escalation() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_prevent_admin_privilege_escalation ON public.admin_users;
CREATE TRIGGER trg_prevent_admin_privilege_escalation
    BEFORE UPDATE ON public.admin_users
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_admin_privilege_escalation();

-- Explicit privileges for admin_users
-- Public anon has zero access; authenticated admins can only SELECT and update full_name/email.
-- postgres & service_role retain full access for SQL Editor / server administration.
REVOKE ALL ON TABLE public.admin_users FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.admin_users TO authenticated;
GRANT UPDATE (full_name, email) ON TABLE public.admin_users TO authenticated;
GRANT ALL ON TABLE public.admin_users TO postgres, service_role;

-- RLS for admin_users
DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;
CREATE POLICY "Admins can view admin_users"
    ON public.admin_users FOR SELECT
    TO authenticated
    USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update own profile" ON public.admin_users;
CREATE POLICY "Admins can update own profile"
    ON public.admin_users FOR UPDATE
    TO authenticated
    USING (auth.uid() = id AND public.is_admin())
    WITH CHECK (
        auth.uid() = id
        AND public.is_admin()
    );

-- ==============================================================================
-- 3. TABLE: website_settings
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.website_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_name TEXT NOT NULL DEFAULT 'Mohammad Mahfooz',
    tagline TEXT DEFAULT 'General Contracting & Construction Services',
    phone TEXT DEFAULT '',
    whatsapp TEXT DEFAULT '',
    email TEXT DEFAULT '',
    address TEXT DEFAULT '',
    working_hours TEXT DEFAULT 'Monday – Saturday: 8:00 AM – 6:00 PM',
    google_maps_url TEXT DEFAULT '',
    primary_accent_color TEXT DEFAULT '#C5A028',
    hero_cta_text TEXT DEFAULT 'Request a Consultation',
    logo_url TEXT DEFAULT '',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.website_settings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.website_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.website_settings TO authenticated;
GRANT ALL ON TABLE public.website_settings TO postgres, service_role;

DROP POLICY IF EXISTS "Public can view website settings" ON public.website_settings;
CREATE POLICY "Public can view website settings"
    ON public.website_settings FOR SELECT
    TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Only admins can modify website settings" ON public.website_settings;
DROP POLICY IF EXISTS "Only admins can insert website settings" ON public.website_settings;
DROP POLICY IF EXISTS "Only admins can update website settings" ON public.website_settings;
DROP POLICY IF EXISTS "Only admins can delete website settings" ON public.website_settings;

CREATE POLICY "Only admins can insert website settings"
    ON public.website_settings FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update website settings"
    ON public.website_settings FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete website settings"
    ON public.website_settings FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ==============================================================================
-- 4. TABLE: website_sections
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.website_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT,
    content TEXT,
    badge_text TEXT,
    primary_button_text TEXT,
    primary_button_link TEXT,
    secondary_button_text TEXT,
    secondary_button_link TEXT,
    image_url TEXT,
    secondary_image_url TEXT,
    extra_data JSONB DEFAULT '{}'::jsonb,
    is_published BOOLEAN DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.website_sections ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.website_sections FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.website_sections TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.website_sections TO authenticated;
GRANT ALL ON TABLE public.website_sections TO postgres, service_role;

DROP POLICY IF EXISTS "Public can view published website sections" ON public.website_sections;
CREATE POLICY "Public can view published website sections"
    ON public.website_sections FOR SELECT
    TO anon, authenticated
    USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Only admins can manage website sections" ON public.website_sections;
DROP POLICY IF EXISTS "Only admins can insert website sections" ON public.website_sections;
DROP POLICY IF EXISTS "Only admins can update website sections" ON public.website_sections;
DROP POLICY IF EXISTS "Only admins can delete website sections" ON public.website_sections;

CREATE POLICY "Only admins can insert website sections"
    ON public.website_sections FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update website sections"
    ON public.website_sections FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete website sections"
    ON public.website_sections FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ==============================================================================
-- 5. TABLE: projects
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Residential', 'Commercial', 'Renovation', 'Industrial', 'Other')),
    description TEXT NOT NULL,
    full_details TEXT,
    location TEXT NOT NULL,
    client_name TEXT,
    completion_year TEXT NOT NULL,
    area_sqft INTEGER,
    cover_image_url TEXT NOT NULL,
    is_featured BOOLEAN DEFAULT false,
    is_published BOOLEAN DEFAULT true,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.projects FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.projects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.projects TO authenticated;
GRANT ALL ON TABLE public.projects TO postgres, service_role;

DROP POLICY IF EXISTS "Public can view published projects" ON public.projects;
CREATE POLICY "Public can view published projects"
    ON public.projects FOR SELECT
    TO anon, authenticated
    USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Only admins can insert projects" ON public.projects;
CREATE POLICY "Only admins can insert projects"
    ON public.projects FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Only admins can update projects" ON public.projects;
CREATE POLICY "Only admins can update projects"
    ON public.projects FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Only admins can delete projects" ON public.projects;
CREATE POLICY "Only admins can delete projects"
    ON public.projects FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ==============================================================================
-- 6. TABLE: project_photos
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.project_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,
    caption TEXT,
    alt_text TEXT,
    is_cover BOOLEAN DEFAULT false,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.project_photos ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.project_photos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.project_photos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.project_photos TO authenticated;
GRANT ALL ON TABLE public.project_photos TO postgres, service_role;

DROP POLICY IF EXISTS "Public can view photos for published projects" ON public.project_photos;
CREATE POLICY "Public can view photos for published projects"
    ON public.project_photos FOR SELECT
    TO anon, authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects p
            WHERE p.id = project_photos.project_id
              AND (p.is_published = true OR public.is_admin())
        )
    );

DROP POLICY IF EXISTS "Only admins can manage project photos" ON public.project_photos;
DROP POLICY IF EXISTS "Only admins can insert project photos" ON public.project_photos;
DROP POLICY IF EXISTS "Only admins can update project photos" ON public.project_photos;
DROP POLICY IF EXISTS "Only admins can delete project photos" ON public.project_photos;

CREATE POLICY "Only admins can insert project photos"
    ON public.project_photos FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update project photos"
    ON public.project_photos FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete project photos"
    ON public.project_photos FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ==============================================================================
-- 7. TABLE: services
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    short_description TEXT NOT NULL,
    detailed_description TEXT,
    features TEXT[] DEFAULT '{}',
    icon_name TEXT DEFAULT 'Building2',
    image_url TEXT,
    display_order INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.services FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.services TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.services TO authenticated;
GRANT ALL ON TABLE public.services TO postgres, service_role;

DROP POLICY IF EXISTS "Public can view published services" ON public.services;
CREATE POLICY "Public can view published services"
    ON public.services FOR SELECT
    TO anon, authenticated
    USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Only admins can manage services" ON public.services;
DROP POLICY IF EXISTS "Only admins can insert services" ON public.services;
DROP POLICY IF EXISTS "Only admins can update services" ON public.services;
DROP POLICY IF EXISTS "Only admins can delete services" ON public.services;

CREATE POLICY "Only admins can insert services"
    ON public.services FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update services"
    ON public.services FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete services"
    ON public.services FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ==============================================================================
-- 8. TABLE: achievements (Experience & Milestones)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_value TEXT NOT NULL,
    label TEXT NOT NULL,
    description TEXT,
    icon_name TEXT DEFAULT 'Award',
    display_order INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.achievements FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.achievements TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.achievements TO authenticated;
GRANT ALL ON TABLE public.achievements TO postgres, service_role;

DROP POLICY IF EXISTS "Public can view published achievements" ON public.achievements;
CREATE POLICY "Public can view published achievements"
    ON public.achievements FOR SELECT
    TO anon, authenticated
    USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Only admins can manage achievements" ON public.achievements;
DROP POLICY IF EXISTS "Only admins can insert achievements" ON public.achievements;
DROP POLICY IF EXISTS "Only admins can update achievements" ON public.achievements;
DROP POLICY IF EXISTS "Only admins can delete achievements" ON public.achievements;

CREATE POLICY "Only admins can insert achievements"
    ON public.achievements FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update achievements"
    ON public.achievements FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete achievements"
    ON public.achievements FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ==============================================================================
-- 9. TABLE: service_locations
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.service_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    city_name TEXT NOT NULL,
    state_region TEXT NOT NULL,
    coverage_description TEXT,
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.service_locations ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.service_locations FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.service_locations TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.service_locations TO authenticated;
GRANT ALL ON TABLE public.service_locations TO postgres, service_role;

DROP POLICY IF EXISTS "Public can view active service locations" ON public.service_locations;
CREATE POLICY "Public can view active service locations"
    ON public.service_locations FOR SELECT
    TO anon, authenticated
    USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Only admins can manage service locations" ON public.service_locations;
DROP POLICY IF EXISTS "Only admins can insert service locations" ON public.service_locations;
DROP POLICY IF EXISTS "Only admins can update service locations" ON public.service_locations;
DROP POLICY IF EXISTS "Only admins can delete service locations" ON public.service_locations;

CREATE POLICY "Only admins can insert service locations"
    ON public.service_locations FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update service locations"
    ON public.service_locations FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete service locations"
    ON public.service_locations FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ==============================================================================
-- 10. TABLE: testimonials
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.testimonials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_name TEXT NOT NULL,
    client_role_company TEXT,
    project_type TEXT,
    rating INTEGER DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT NOT NULL,
    avatar_url TEXT,
    is_published BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.testimonials FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.testimonials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.testimonials TO authenticated;
GRANT ALL ON TABLE public.testimonials TO postgres, service_role;

DROP POLICY IF EXISTS "Public can view published testimonials" ON public.testimonials;
CREATE POLICY "Public can view published testimonials"
    ON public.testimonials FOR SELECT
    TO anon, authenticated
    USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Only admins can manage testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Only admins can insert testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Only admins can update testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Only admins can delete testimonials" ON public.testimonials;

CREATE POLICY "Only admins can insert testimonials"
    ON public.testimonials FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update testimonials"
    ON public.testimonials FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete testimonials"
    ON public.testimonials FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ==============================================================================
-- 11. TABLE: quote_inquiries (Private Customer Inquiries)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.quote_inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    email TEXT,
    project_location TEXT NOT NULL,
    construction_type TEXT NOT NULL,
    estimated_budget TEXT,
    plot_area TEXT,
    requirements TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'contacted', 'estimated', 'archived')),
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.quote_inquiries ENABLE ROW LEVEL SECURITY;

-- Public anon can ONLY INSERT; cannot SELECT, UPDATE, or DELETE private inquiries.
REVOKE ALL ON TABLE public.quote_inquiries FROM PUBLIC, anon, authenticated;
GRANT INSERT ON TABLE public.quote_inquiries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.quote_inquiries TO authenticated;
GRANT ALL ON TABLE public.quote_inquiries TO postgres, service_role;

DROP POLICY IF EXISTS "Public can submit quote inquiries" ON public.quote_inquiries;
CREATE POLICY "Public can submit quote inquiries"
    ON public.quote_inquiries FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        status = 'new'
        AND admin_notes IS NULL
    );

DROP POLICY IF EXISTS "Only admins can read quote inquiries" ON public.quote_inquiries;
CREATE POLICY "Only admins can read quote inquiries"
    ON public.quote_inquiries FOR SELECT
    TO authenticated
    USING (public.is_admin());

DROP POLICY IF EXISTS "Only admins can update quote inquiries" ON public.quote_inquiries;
CREATE POLICY "Only admins can update quote inquiries"
    ON public.quote_inquiries FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Only admins can delete quote inquiries" ON public.quote_inquiries;
CREATE POLICY "Only admins can delete quote inquiries"
    ON public.quote_inquiries FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- Grant sequence usage if any sequences are present in public schema
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- ==============================================================================
-- 12. STORAGE BUCKET CONFIGURATION ('contractor-media')
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'contractor-media',
    'contractor-media',
    true,
    10485760, -- 10 MB limit matching frontend validation
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public media access" ON storage.objects;
CREATE POLICY "Public media access"
    ON storage.objects FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'contractor-media');

DROP POLICY IF EXISTS "Admin upload media" ON storage.objects;
CREATE POLICY "Admin upload media"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'contractor-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin update media" ON storage.objects;
CREATE POLICY "Admin update media"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (bucket_id = 'contractor-media' AND public.is_admin())
    WITH CHECK (bucket_id = 'contractor-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin delete media" ON storage.objects;
CREATE POLICY "Admin delete media"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'contractor-media' AND public.is_admin());

-- ==============================================================================
-- 13. SEED INITIAL DATA (Idempotent - Replace Placeholder Values via Admin CMS)
-- NOTE: Sample website sections, services, unverified metrics, projects,
--       service locations, and testimonials are saved as Draft/Inactive
--       (is_published = false / is_active = false) by default so no fictional
--       or unverified details appear publicly until reviewed & published in Admin.
-- ==============================================================================

-- Website Settings Seed (Editable via Admin Dashboard -> 10. Contact Information & 12. Website Settings)
INSERT INTO public.website_settings (
    id, site_name, tagline, phone, whatsapp, email, address, working_hours, primary_accent_color, hero_cta_text
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Mohammad Mahfooz',
    'General Contracting & Construction Services',
    '',
    '',
    '',
    '',
    'Monday – Saturday: 8:00 AM – 6:00 PM',
    '#C5A028',
    'Request a Consultation'
) ON CONFLICT (id) DO NOTHING;

-- Website Sections Seed (Unpublished/Draft by default: is_published = false)
INSERT INTO public.website_sections (section_key, title, subtitle, content, badge_text, primary_button_text, primary_button_link, secondary_button_text, secondary_button_link, image_url, is_published)
VALUES
('hero',
 'Engineered Precision. Built for Generations.',
 'General Contracting & Civil Construction',
 'Delivering residential, commercial, and renovation construction with disciplined site supervision and transparent execution.',
 'Quality Craftsmanship & Site Discipline',
 'Explore Completed Projects',
 '#projects',
 'Request an Accurate Quote',
 '#quote',
 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1920&q=80',
 false),

('about',
 'Craftsmanship and Engineering Integrity',
 'About Mohammad Mahfooz',
 'Mohammad Mahfooz leads construction execution focused on structural durability, disciplined site management, and clear client communication from foundation to finishing.',
 'Leadership & Execution',
 'View Services',
 '#services',
 'Contact Directly',
 '#contact',
 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
 false),

('how_we_work',
 'A Disciplined 4-Stage Construction Process',
 'Our Workflow',
 'From initial site review and planning to execution and final handover, every project follows structured quality checkpoints and transparent progress updates.',
 'Project Workflow',
 'Request a Quote',
 '#quote',
 'Contact Us',
 '#contact',
 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
 false)
ON CONFLICT (section_key) DO NOTHING;

-- Achievements Seed (Confirmed facts published; optional/unverified metrics kept as Draft)
INSERT INTO public.achievements (id, metric_value, label, description, icon_name, display_order, is_published)
VALUES
('55555555-5555-5555-5555-555555555501', '20+', 'Years of Field Experience', 'Over 20 years of hands-on general contracting and site supervision.', 'Award', 1, true),
('55555555-5555-5555-5555-555555555502', '60+', 'Completed Projects', 'Residential and commercial builds delivered on schedule and within agreed budget.', 'Building2', 2, true),
('55555555-5555-5555-5555-555555555503', '1.2M+', 'Square Feet Constructed', 'Optional metric — review and publish from Admin Dashboard.', 'Ruler', 3, false),
('55555555-5555-5555-5555-555555555504', 'Zero', 'Safety Incident Records', 'Optional metric — review and publish from Admin Dashboard.', 'ShieldCheck', 4, false)
ON CONFLICT (id) DO NOTHING;

-- Services Seed (Unpublished/Draft by default: is_published = false)
INSERT INTO public.services (id, title, short_description, detailed_description, features, icon_name, image_url, display_order, is_published)
VALUES
('66666666-6666-6666-6666-666666666601',
 'Residential Construction',
 'Turnkey general contracting for private homes, villas, and custom residences.',
 'From foundation excavation to finishing work, we coordinate materials, teams, and site execution to deliver durable residential builds.',
 ARRAY['Architectural Coordination', 'RCC & Structural Framing', 'Electrical & Plumbing Integration', 'Interior & Exterior Finishing'],
 'Home',
 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
 1,
 false),

('66666666-6666-6666-6666-666666666602',
 'Commercial Development',
 'Office spaces, retail buildings, and commercial facilities built to specification.',
 'Structured project execution featuring clear milestone scheduling, quality supervision, and complete MEP installation for commercial clients.',
 ARRAY['Milestone Scheduling', 'Commercial MEP Systems', 'Site Quality Audits', 'Budget & Material Tracking'],
 'Building2',
 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
 2,
 false),

('66666666-6666-6666-6666-666666666603',
 'Renovation & Structural Remodeling',
 'Load-bearing alterations, structural strengthening, and complete property renovations.',
 'Specialized structural modifications, beam upgrades, and layout transformations performed with careful engineering discipline.',
 ARRAY['Load-Bearing Modifications', 'Foundation & Column Strengthening', 'Facade & Interior Upgrades', 'Space Expansion'],
 'Hammer',
 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=900&q=80',
 3,
 false),

('66666666-6666-6666-6666-666666666604',
 'Turnkey Construction Management',
 'End-to-end contractor oversight, vendor coordination, cost tracking, and site supervision.',
 'Complete site oversight from planning through final handover, ensuring transparent material accounting, quality checks, and progress reporting.',
 ARRAY['Itemized Bill of Quantities', 'Regular Site Progress Updates', 'Vendor Quality Audits', 'Milestone-Based Execution'],
 'ClipboardCheck',
 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',
 4,
 false)
ON CONFLICT (id) DO NOTHING;

-- Projects Seed (FICTIONAL DEMO PROJECTS - Unpublished by default: is_published = false)
INSERT INTO public.projects (id, title, slug, category, description, full_details, location, client_name, completion_year, area_sqft, cover_image_url, is_featured, is_published, order_index)
VALUES
('11111111-1111-1111-1111-111111111111',
 'The Obsidian Heights Villa',
 'obsidian-heights-villa',
 'Residential',
 'A 7,800 sq ft modern cantilevered estate engineered with exposed structural steel and floor-to-ceiling panoramic glass.',
 'Full general contracting package including deep caisson drilling into bedrock, post-tensioned slabs, custom Italian travertine facade, and infinity edge pool structural framing.',
 'West Hills Heights',
 'Private Client',
 '2025',
 7800,
 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
 false, false, 1),

('22222222-2222-2222-2222-222222222222',
 'AeroTech Commercial Plaza',
 'aerotech-commercial-plaza',
 'Commercial',
 'Modern 4-story commercial office and retail pavilion featuring sustainable timber-hybrid composite framing.',
 'Turnkey construction completed two months ahead of schedule with zero safety incidents. Integrated high-efficiency HVAC and curtain wall facade system.',
 'Metro Innovation Corridor',
 'AeroTech Ventures LLC',
 '2024',
 34000,
 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
 false, false, 2),

('33333333-3333-3333-3333-333333333333',
 'Heritage Industrial Loft Renovation',
 'heritage-industrial-loft-renovation',
 'Renovation',
 'Full structural rehabilitation of a 1920s brick warehouse into luxury penthouse lofts and creative studios.',
 'Underpinned existing masonry foundations, installed interior steel moment frames, restored original timber joists, and integrated modern soundproofing and mechanical chases.',
 'Old Port District',
 'Loft Development Group',
 '2024',
 14500,
 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
 false, false, 3),

('44444444-4444-4444-4444-444444444444',
 'Kensington Modern Residence',
 'kensington-modern-residence',
 'Residential',
 'Minimalist architectural residence built with ultra-high performance concrete and custom zinc cladding.',
 'Challenging hillside lot requiring 22-foot retaining walls, precision seismic engineering, and bespoke acoustic isolation throughout living pavilions.',
 'Kensington Hills',
 'Private Residence',
 '2023',
 5400,
 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
 false, false, 4)
ON CONFLICT (id) DO NOTHING;

-- Project Photos Seed (Linked to Draft projects above, so hidden from public until published)
INSERT INTO public.project_photos (id, project_id, image_url, caption, alt_text, is_cover, display_order)
VALUES
('77777777-7777-7777-7777-777777777701', '11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', 'Front exterior cantilever and entry portal', 'Obsidian Heights Villa exterior view', true, 1),
('77777777-7777-7777-7777-777777777702', '11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80', 'Great room with double-height architectural glazing', 'Villa living room interior', false, 2),
('77777777-7777-7777-7777-777777777703', '11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80', 'Rear pool terrace and structural overhang', 'Pool and architectural cantilever', false, 3),

('77777777-7777-7777-7777-777777777704', '22222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80', 'Curtain wall facade and public plaza', 'Commercial building facade', true, 1),
('77777777-7777-7777-7777-777777777705', '22222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80', 'Main atrium with exposed steel lattice', 'Corporate lobby architecture', false, 2),

('77777777-7777-7777-7777-777777777706', '33333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80', 'Restored brickwork and structural steel stairs', 'Warehouse conversion loft interior', true, 1),
('77777777-7777-7777-7777-777777777707', '33333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', 'Rooftop private terrace addition', 'Rooftop renovation terrace', false, 2)
ON CONFLICT (id) DO NOTHING;

-- Service Locations Seed (FICTIONAL DEMO AREAS - Inactive by default: is_active = false)
INSERT INTO public.service_locations (id, city_name, state_region, coverage_description, is_active, display_order)
VALUES
('88888888-8888-8888-8888-888888888801', 'Metropolitan Core & Financial District', 'Downtown / Central', 'Commercial developments, corporate interiors, and historical retrofits', false, 1),
('88888888-8888-8888-8888-888888888802', 'West Valley & Hills Estates', 'West District', 'Luxury residential custom builds, hillside structural projects, and private estates', false, 2),
('88888888-8888-8888-8888-888888888803', 'Northern Tech Corridor', 'North Suburbs', 'Commercial campuses, industrial facilities, and modern office plazas', false, 3),
('88888888-8888-8888-8888-888888888804', 'Harbor & Coastal District', 'South Coast', 'Marine-grade engineering, weather-resistant builds, and coastal luxury villas', false, 4)
ON CONFLICT (id) DO NOTHING;

-- Testimonials Seed (FICTIONAL DEMO REVIEWS - Unpublished by default: is_published = false)
INSERT INTO public.testimonials (id, client_name, client_role_company, project_type, rating, review_text, avatar_url, is_published, display_order)
VALUES
('99999999-9999-9999-9999-999999999901', 'David Sterling', 'Managing Partner, Sterling Development Group', 'Commercial Office Plaza', 5,
 'Mohammad Mahfooz is that rare general contractor who operates with the engineering discipline of a structural engineer and the aesthetic precision of a luxury architect. Our 34,000 sq ft plaza was delivered on budget and ahead of time.',
 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80', false, 1),

('99999999-9999-9999-9999-999999999902', 'Elena Rostova', 'Homeowner & Interior Architect', 'Bespoke Modern Villa', 5,
 'Building our dream home on a complex hillside was daunting until we partnered with Mohammad. His communication, daily photo updates, and zero tolerance for subpar workmanship made the entire 14-month process a masterclass in contractor professionalism.',
 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80', false, 2),

('99999999-9999-9999-9999-999999999903', 'Marcus Vance', 'Director of Assets, Heritage Property Trust', 'Historic Warehouse Retrofit', 5,
 'Preserving a 100-year-old brick facade while adding four stories of internal steel requires exceptional technical acumen. Mahfooz solved complex structural surprises swiftly without blowing our contingency budget.',
 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', false, 3)
ON CONFLICT (id) DO NOTHING;
