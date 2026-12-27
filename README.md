# Mohammad Mahfooz — Construction Contractor Platform & Secure Admin Dashboard

A luxury, fully functional, responsive construction contractor website and secure administrative content management system (CMS) built for **Mohammad Mahfooz (General Contractor & Structural Specialist)**.

The platform provides a public-facing website crafted with a **Black, White, and Gold** theme, paired with an executive administrator dashboard allowing Mohammad Mahfooz to manage and edit every section, building project, high-resolution photograph, service, achievement metric, and customer quote inquiry without touching code.

---

## 🚀 Quick Deployment to Vercel & GitHub

This project is pre-configured for **1-click zero-configuration deployment on Vercel** and clean tracking on **GitHub**.

### 1. Push to GitHub

If you have Git installed, run these commands inside the `c:\mahfooz` folder:

```bash
# 1. Initialize git repository
git init

# 2. Stage all files (respecting .gitignore)
git add .

# 3. Create initial commit
git commit -m "Initial commit: Mohammad Mahfooz Contractor Website & Admin Dashboard"

# 4. Rename main branch
git branch -M main

# 5. Add your GitHub repository remote URL (create a new empty repo on github.com first)
git remote add origin https://github.com/<your-username>/<your-repo-name>.git

# 6. Push to GitHub
git push -u origin main
```

*(Alternatively, you can drag and drop this project into **GitHub Desktop** or open this folder in **VS Code** and use the built-in Source Control tab to publish to GitHub).*

---

### 2. Deploy on Vercel

1. Log in to [Vercel](https://vercel.com) with your GitHub account.
2. Click **"Add New..."** &rarr; **"Project"**.
3. Select your GitHub repository (`mohammad-mahfooz-contractor`).
4. Vercel will automatically detect the **Vite** framework from `vercel.json`:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
5. **Add Environment Variables in Vercel:**  
   Under the **Environment Variables** section, add the following (see `.env.example`):
   
   | Variable Name | Value Description | Example |
   | :--- | :--- | :--- |
   | `VITE_SUPABASE_URL` | Your Supabase Project URL | `https://xyzcompany.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | Your Supabase Anon Public Key | `eyJhbGciOi...` |
   | `VITE_ADMIN_EMAIL` | Authorized Admin Email for Mahfooz | `admin@mahfoozconstruction.com` |

   *(Note: If you haven't set up Supabase yet, you can leave `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` blank or unset — the app will run in high-performance local persistence demo mode with full interactivity!)*

6. Click **"Deploy"**. Vercel will build and provide your live production URL (e.g., `https://mahfooz-contractor.vercel.app`) in under 60 seconds!

---

## 🏗️ Architecture & Technology Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Styling & Theme:** Tailwind CSS with custom luxury gold gradients (`#C5A028`), obsidian dark backgrounds (`#07090C`, `#0D1117`), Cinzel/Playfair Display typography, and responsive layouts
- **Icons:** Lucide React
- **Hosting Configuration:** `vercel.json` SPA client-side rewrite rules (ensures routes like `/admin/login` and `/admin` reload seamlessly without 404s)
- **Backend / Authentication:** Supabase Auth (Email & Password, role-verified)
- **Database:** Supabase PostgreSQL with comprehensive Row Level Security (RLS)
- **Object Storage:** Supabase Storage (Bucket: `contractor-media`) for project and section photographs
- **Resilient Fallback Mode:** Dual-driver API service that operates smoothly in local offline mode when Supabase keys are not yet configured, and seamlessly switches to live Supabase Auth, PostgreSQL, and Storage the moment environment variables are entered.

---

## 🛡️ User Roles & Permissions Matrix

| Capability | Public Visitor | Administrator (Mohammad Mahfooz) |
| :--- | :---: | :---: |
| View Published Projects, Services & Photos | ✅ Yes | ✅ Yes |
| View Unpublished / Draft Content | ❌ Denied | ✅ Yes |
| Access Admin Portal (`/admin/login`, `/admin`) | ❌ Denied | ✅ Yes |
| Submit New Quote Inquiries | ✅ Yes | ✅ Yes |
| Read / Inspect Other Customer Inquiries | ❌ Strictly Denied (RLS Enforced) | ✅ Yes |
| Edit Website Sections, Bio & Settings | ❌ Denied | ✅ Yes |
| Upload, Replace & Delete Photographs | ❌ Denied | ✅ Yes |
| Create, Edit & Delete Building Projects | ❌ Denied | ✅ Yes |
| Public User Self-Registration | ❌ Disabled | ❌ Disabled (Pre-authorized only) |

---

## 📂 Project Structure

```
c:\mahfooz\
├── .gitignore                  # Production Git ignore rules (protects .env, node_modules, dist)
├── vercel.json                 # Vercel deployment & SPA client-side routing rewrites
├── supabase/
│   └── schema.sql              # Complete PostgreSQL schema, RLS policies, buckets & seed data
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.tsx      # Public responsive luxury header with quote CTA & direct buttons
│   │   │   ├── Footer.tsx      # Public footer with contractor info & discreet admin link
│   │   │   ├── Modal.tsx       # Accessible dialog modal
│   │   │   ├── ConfirmDialog.tsx # Destruction safety dialogs for delete actions
│   │   │   ├── ImageUploadModal.tsx # Multi-mode image manager (Upload / URL / Captions)
│   │   │   └── Toast.tsx       # Live toast feedback notifications
│   │   └── public/
│   │       ├── HeroSection.tsx # Luxury architectural hero banner
│   │       ├── AboutSection.tsx # Contractor profile, leadership creed & licensing
│   │       ├── ServicesSection.tsx # 4+ contracting service cards with deliverables
│   │       ├── ProjectsSection.tsx # Filterable portfolio (Residential, Commercial, Renovation)
│   │       ├── ProjectDetailModal.tsx # Full architectural gallery & specs lightbox
│   │       ├── GallerySection.tsx # High-definition image archive with full zoom modal
│   │       ├── AchievementsSection.tsx # Key metrics (18+ Years, 240+ Builds, 100% Safety)
│   │       ├── HowWeWorkSection.tsx # 4-stage engineering protocol
│   │       ├── LocationsSection.tsx # Active geographic coverage areas
│   │       ├── TestimonialsSection.tsx # Verified client reviews & 5-star ratings
│   │       ├── QuoteCalculatorSection.tsx # Interactive cost estimator & inquiry form
│   │       └── ContactSection.tsx # Direct phone, priority WhatsApp, office address
│   ├── context/
│   │   ├── AuthContext.tsx     # Supabase Auth session & role-verification state
│   │   └── WebsiteDataContext.tsx # Global CRUD operations, sync, and toast notifications
│   ├── lib/
│   │   ├── supabase.ts         # Supabase client & image storage upload handler
│   │   └── constants.ts        # Seed data and default contractor records
│   ├── pages/
│   │   ├── PublicHomePage.tsx  # Full public showcase landing page
│   │   ├── AdminLoginPage.tsx  # Secure admin portal at /admin/login
│   │   └── admin/
│   │       ├── AdminLayout.tsx # Responsive admin dashboard shell with 13-item menu
│   │       ├── AdminOverview.tsx # Real database stats, recent inquiries & quick actions
│   │       ├── ManageSections.tsx # Live content editor for Hero, About, How We Work, CTAs
│   │       ├── ManageProjects.tsx # CRUD portfolio management, categories, draft/publish
│   │       ├── ManageProjectPhotos.tsx # Multi-photo gallery uploader, cover photo selector
│   │       ├── ManageServices.tsx # Services editor with custom features and imagery
│   │       ├── ManageAbout.tsx # Biography, executive portrait, certifications
│   │       ├── ManageAchievements.tsx # Metric statistics and milestones editor
│   │       ├── ManageLocations.tsx # Active coverage cities and districts
│   │       ├── ManageTestimonials.tsx # Client reviews, ratings, and avatars
│   │       ├── ManageContact.tsx # Direct telephone, WhatsApp, email, office address
│   │       ├── ManageInquiries.tsx # Encrypted client lead CRM with status pipeline
│   │       └── WebsiteSettingsPage.tsx # Brand name, tagline, gold accent colors, logo
│   ├── services/
│   │   └── api.ts              # Database abstraction layer (Supabase + Local sync)
│   ├── types/
│   │   └── index.ts            # TypeScript interfaces
│   ├── App.tsx                 # Client router supporting /, /admin/login, and /admin/*
│   ├── index.css               # Tailwind directives and gold luxury accents
│   └── main.tsx                # Application bootstrap
├── .env.example                # Environment variables template
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

---

## 🗄️ Supabase Database Schema & RLS Setup

1. Open your [Supabase Project Dashboard](https://app.supabase.com).
2. Navigate to **SQL Editor** in the left sidebar.
3. Open `supabase/schema.sql` from this codebase, copy the entire SQL script, and click **Run**.

This will automatically create:
- `admin_users` table with strict role checking
- `website_settings`, `website_sections`, `projects`, `project_photos`, `services`, `achievements`, `service_locations`, `testimonials`
- `quote_inquiries` table with write-only policy for public visitors and read/write policy strictly for authenticated administrators
- `contractor-media` Supabase Storage bucket with public read access and admin-only upload/delete policies
- Realistic initial seed data for Mohammad Mahfooz

---

## 🔑 Creating the Secure Administrator Account for Mohammad Mahfooz

1. In Supabase Dashboard, go to **Authentication &rarr; Users**.
2. Click **Add User &rarr; Create User**.
3. Enter Mohammad Mahfooz's email: `admin@mahfoozconstruction.com` (or the email configured in `VITE_ADMIN_EMAIL`).
4. Set a strong password of your choice.
5. In the **SQL Editor**, execute this query to link the authentication user to the authorized administrator table:

```sql
INSERT INTO public.admin_users (id, email, full_name, role)
SELECT id, email, 'Mohammad Mahfooz', 'admin'
FROM auth.users
WHERE email = 'admin@mahfoozconstruction.com'
ON CONFLICT (id) DO NOTHING;
```

---

## 💻 Running the Application Locally

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Run TypeScript compilation and build production bundle
npm run build

# Preview production build
npm run preview
```
