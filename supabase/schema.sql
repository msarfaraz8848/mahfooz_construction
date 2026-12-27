-- ==============================================================================
-- MOHAMMAD MAHFOOZ CONSTRUCTION CONTRACTOR - SUPABASE DATABASE SCHEMA
-- Row-Level Security (RLS) Enabled & Production Hardened
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 2. TABLE: admin_users (Authorized Administrators)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT DEFAULT 'Mohammad Mahfooz',
    role TEXT DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current authenticated user is an authorized admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE id = auth.uid()
  );
$$;

-- RLS for admin_users
CREATE POLICY "Admins can view admin_users"
    ON public.admin_users FOR SELECT
    TO authenticated
    USING (public.is_admin());

CREATE POLICY "Admins can update own profile"
    ON public.admin_users FOR UPDATE
    TO authenticated
    USING (auth.uid() = id);

-- ==============================================================================
-- 3. TABLE: website_settings
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.website_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_name TEXT NOT NULL DEFAULT 'Mohammad Mahfooz - Construction Contractor',
    tagline TEXT DEFAULT 'Architectural Precision & Luxury Contracting',
    phone TEXT DEFAULT '+1 (555) 382-9901',
    whatsapp TEXT DEFAULT '+1 (555) 382-9901',
    email TEXT DEFAULT 'contact@mahfoozconstruction.com',
    address TEXT DEFAULT '450 Engineering Parkway, Suite 800',
    working_hours TEXT DEFAULT 'Mon - Sat: 8:00 AM - 6:00 PM',
    google_maps_url TEXT DEFAULT '',
    primary_accent_color TEXT DEFAULT '#C5A028',
    hero_cta_text TEXT DEFAULT 'Request a Consultation',
    logo_url TEXT DEFAULT '',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view website settings"
    ON public.website_settings FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Only admins can modify website settings"
    ON public.website_settings FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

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

CREATE POLICY "Public can view published website sections"
    ON public.website_sections FOR SELECT
    TO anon, authenticated
    USING (is_published = true OR public.is_admin());

CREATE POLICY "Only admins can manage website sections"
    ON public.website_sections FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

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

CREATE POLICY "Public can view published projects"
    ON public.projects FOR SELECT
    TO anon, authenticated
    USING (is_published = true OR public.is_admin());

CREATE POLICY "Only admins can insert projects"
    ON public.projects FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update projects"
    ON public.projects FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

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

CREATE POLICY "Only admins can manage project photos"
    ON public.project_photos FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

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

CREATE POLICY "Public can view published services"
    ON public.services FOR SELECT
    TO anon, authenticated
    USING (is_published = true OR public.is_admin());

CREATE POLICY "Only admins can manage services"
    ON public.services FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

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

CREATE POLICY "Public can view published achievements"
    ON public.achievements FOR SELECT
    TO anon, authenticated
    USING (is_published = true OR public.is_admin());

CREATE POLICY "Only admins can manage achievements"
    ON public.achievements FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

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

CREATE POLICY "Public can view active service locations"
    ON public.service_locations FOR SELECT
    TO anon, authenticated
    USING (is_active = true OR public.is_admin());

CREATE POLICY "Only admins can manage service locations"
    ON public.service_locations FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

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

CREATE POLICY "Public can view published testimonials"
    ON public.testimonials FOR SELECT
    TO anon, authenticated
    USING (is_published = true OR public.is_admin());

CREATE POLICY "Only admins can manage testimonials"
    ON public.testimonials FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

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
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'contacted', 'estimated', 'archived')),
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.quote_inquiries ENABLE ROW LEVEL SECURITY;

-- CRITICAL SECURITY RULE: Public visitors can INSERT their quote inquiries,
-- but visitors CANNOT SELECT, UPDATE, or DELETE ANY inquiry.
CREATE POLICY "Public can submit quote inquiries"
    ON public.quote_inquiries FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Only authenticated admins can SELECT, UPDATE, DELETE inquiries
CREATE POLICY "Only admins can read quote inquiries"
    ON public.quote_inquiries FOR SELECT
    TO authenticated
    USING (public.is_admin());

CREATE POLICY "Only admins can update quote inquiries"
    ON public.quote_inquiries FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete quote inquiries"
    ON public.quote_inquiries FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ==============================================================================
-- 12. STORAGE BUCKET CONFIGURATION
-- ==============================================================================
-- Execute in Supabase SQL editor to create the public bucket for media
INSERT INTO storage.buckets (id, name, public)
VALUES ('contractor-media', 'contractor-media', true)
ON CONFLICT (id) DO NOTHING;

-- Public can read images from the bucket
CREATE POLICY "Public media access"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'contractor-media');

-- Only verified admins can upload/update/delete media files
CREATE POLICY "Admin upload media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'contractor-media' AND public.is_admin());

CREATE POLICY "Admin update media"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'contractor-media' AND public.is_admin());

CREATE POLICY "Admin delete media"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'contractor-media' AND public.is_admin());

-- ==============================================================================
-- 13. SEED INITIAL REAL DATA FOR MOHAMMAD MAHFOOZ
-- ==============================================================================

-- Website Settings Seed
INSERT INTO public.website_settings (
    id, site_name, tagline, phone, whatsapp, email, address, working_hours, primary_accent_color, hero_cta_text
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Mohammad Mahfooz',
    'Master General Contractor & Architectural Construction',
    '+1 (555) 782-9012',
    '+1 (555) 782-9012',
    'contact@mahfoozconstruction.com',
    '742 Grand Central Boulevard, Engineering Quarter',
    'Monday – Saturday: 7:30 AM – 6:30 PM',
    '#C5A028',
    'Schedule a Private Site Review'
) ON CONFLICT (id) DO NOTHING;

-- Website Sections Seed
INSERT INTO public.website_sections (section_key, title, subtitle, content, badge_text, primary_button_text, primary_button_link, secondary_button_text, secondary_button_link, image_url)
VALUES
('hero', 
 'Architectural Mastery. Engineered Precision. Built for Generations.',
 'Licensed General Contractor & Structural Specialist',
 'Delivering high-end residential luxury estates, commercial complexes, and bespoke structural transformations with uncompromising craftsmanship and meticulous project execution.',
 'Licensed & Insured Master Contractor',
 'Explore Completed Projects',
 '#projects',
 'Request an Accurate Quote',
 '#quote',
 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1920&q=80'),

('about', 
 'Decades of Unyielding Craftsmanship and Engineering Integrity',
 'About Mohammad Mahfooz',
 'Mohammad Mahfooz has established a reputation for uncompromising construction excellence. Leading from the ground up, Mahfooz blends structural engineering foresight with high-end architectural aesthetics. Every foundation poured, frame erected, and finish applied reflects a commitment to structural longevity, safety, and client transparency.',
 'Executive Leadership',
 'View Our Services',
 '#services',
 'Contact Directly',
 '#contact',
 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80'),

('how_we_work',
 'A Disciplined, Transparent 4-Stage Construction Protocol',
 'Our Proven Process',
 'From initial geotechnical analysis to final occupancy permits, we eliminate construction uncertainty through rigorous site governance, daily superintendent oversight, and transparent cost milestones.',
 'Engineered Workflow',
 'Request Feasibility Review',
 '#quote',
 'Call Us Directly',
 'tel:+15557829012',
 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80')
ON CONFLICT (section_key) DO NOTHING;

-- Achievements Seed
INSERT INTO public.achievements (metric_value, label, description, icon_name, display_order)
VALUES
('18+', 'Years of Field Leadership', 'Extensive master contracting and structural supervision experience.', 'Award', 1),
('240+', 'Delivered Projects', 'On-time, within budget residential and commercial construction.', 'Building2', 2),
('1.2M+', 'Square Feet Constructed', 'Spanning custom residences, commercial towers, and industrial spaces.', 'Ruler', 3),
('Zero', 'Safety Incident Records', 'Industry-leading OSHA safety compliance and zero compromise on site.', 'ShieldCheck', 4);

-- Services Seed
INSERT INTO public.services (title, short_description, detailed_description, features, icon_name, image_url, display_order)
VALUES
('Luxury Custom Residences', 
 'Turnkey general contracting for premier private estates, modern villas, and architectural homes.', 
 'From deep foundation excavation to custom millwork, we manage every subcontractor, engineering spec, and structural detail to deliver exquisite residential properties.',
 ARRAY['Architectural Coordination', 'Structural Concrete & Steel Framing', 'Smart Home & Energy Infrastructure', 'Fine Interior Finishes'],
 'Home',
 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
 1),

('Commercial Development', 
 'Corporate headquarters, retail centers, and multi-story commercial facilities built to strict specs.', 
 'High-capacity project management featuring strict timeline governance, municipal code approvals, and state-of-the-art MEP installation for commercial clients.',
 ARRAY['Fast-Track Scheduling', 'Commercial MEP & Fire Systems', 'ADA Compliance & Accessibility', 'Value Engineering Audits'],
 'Building2',
 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
 2),

('Structural Renovation & Retrofitting', 
 'Comprehensive load-bearing reconfigurations, seismic retrofitting, and historic restorations.', 
 'Specialized structural modifications, beam replacements, and modern open-plan transformations performed with precision engineering and zero compromise to building integrity.',
 ARRAY['Load-Bearing Wall Removals', 'Seismic & Foundation Reinforcement', 'Historic Facade Preservation', 'Modern Space Expansion'],
 'Hammer',
 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=900&q=80',
 3),

('Turnkey Construction Management', 
 'End-to-end owner representation, vendor procurement, cost control, and rigorous site supervision.', 
 'Complete oversight from schematic design through final punch-list handover, ensuring transparent budgeting, material quality control, and milestone-based reporting.',
 ARRAY['Detailed Bill of Quantities', 'Daily Drone & Photo Progress', 'Subcontractor Quality Audits', 'Guaranteed Maximum Price (GMP)'],
 'ClipboardCheck',
 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',
 4);

-- Projects Seed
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
 true, true, 1),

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
 true, true, 2),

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
 true, true, 3),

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
 true, true, 4)
ON CONFLICT (id) DO NOTHING;

-- Project Photos Seed
INSERT INTO public.project_photos (project_id, image_url, caption, alt_text, is_cover, display_order)
VALUES
('11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', 'Front exterior cantilever and entry portal', 'Obsidian Heights Villa exterior view', true, 1),
('11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80', 'Great room with double-height architectural glazing', 'Villa living room interior', false, 2),
('11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80', 'Rear pool terrace and structural overhang', 'Pool and architectural cantilever', false, 3),

('22222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80', 'Curtain wall facade and public plaza', 'Commercial building facade', true, 1),
('22222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80', 'Main atrium with exposed steel lattice', 'Corporate lobby architecture', false, 2),

('33333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80', 'Restored brickwork and structural steel stairs', 'Warehouse conversion loft interior', true, 1),
('33333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', 'Rooftop private terrace addition', 'Rooftop renovation terrace', false, 2)
ON CONFLICT DO NOTHING;

-- Service Locations Seed
INSERT INTO public.service_locations (city_name, state_region, coverage_description, is_active, display_order)
VALUES
('Metropolitan Core & Financial District', 'Downtown / Central', 'Commercial developments, corporate interiors, and historical retrofits', true, 1),
('West Valley & Hills Estates', 'West District', 'Luxury residential custom builds, hillside structural projects, and private estates', true, 2),
('Northern Tech Corridor', 'North Suburbs', 'Commercial campuses, industrial facilities, and modern office plazas', true, 3),
('Harbor & Coastal District', 'South Coast', 'Marine-grade engineering, hurricane-resistant builds, and coastal luxury villas', true, 4);

-- Testimonials Seed
INSERT INTO public.testimonials (client_name, client_role_company, project_type, rating, review_text, avatar_url, is_published, display_order)
VALUES
('David Sterling', 'Managing Partner, Sterling Development Group', 'Commercial Office Plaza', 5, 
 'Mohammad Mahfooz is that rare general contractor who operates with the engineering discipline of a structural engineer and the aesthetic precision of a luxury architect. Our 34,000 sq ft plaza was delivered on budget and ahead of time.',
 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80', true, 1),

('Elena Rostova', 'Homeowner & Interior Architect', 'Bespoke Modern Villa', 5,
 'Building our dream home on a complex hillside was daunting until we partnered with Mohammad. His communication, daily photo updates, and zero tolerance for subpar workmanship made the entire 14-month process a masterclass in contractor professionalism.',
 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80', true, 2),

('Marcus Vance', 'Director of Assets, Heritage Property Trust', 'Historic Warehouse Retrofit', 5,
 'Preserving a 100-year-old brick facade while adding four stories of internal steel requires exceptional technical acumen. Mahfooz solved complex structural surprises swiftly without blowing our contingency budget.',
 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', true, 3);
