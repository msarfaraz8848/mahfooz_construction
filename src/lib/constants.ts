import { 
  WebsiteSettings, 
  WebsiteSection, 
  Project, 
  Service, 
  Achievement, 
  ServiceLocation, 
  Testimonial,
  QuoteInquiry 
} from '../types';
import { formatINRRange } from './currency';

export const INITIAL_SETTINGS: WebsiteSettings = {
  id: 'settings-001',
  site_name: 'Mohammad Mahfooz',
  tagline: 'Master General Contractor & Architectural Construction',
  phone: '+1 (555) 782-9012',
  whatsapp: '+1 (555) 782-9012',
  email: 'contact@mahfoozconstruction.com',
  address: '742 Grand Central Boulevard, Engineering Quarter',
  working_hours: 'Monday – Saturday: 7:30 AM – 6:30 PM',
  google_maps_url: 'https://maps.google.com',
  primary_accent_color: '#C5A028',
  hero_cta_text: 'Schedule Site Consultation',
  logo_url: ''
};

export const INITIAL_SECTIONS: Record<string, WebsiteSection> = {
  hero: {
    id: 'sec-hero-01',
    section_key: 'hero',
    title: 'Architectural Mastery. Engineered Precision. Built for Generations.',
    subtitle: 'Licensed General Contractor & Structural Specialist',
    content: 'Delivering bespoke high-end residences, complex commercial facilities, and structural renovations with uncompromising craftsmanship and site discipline.',
    badge_text: 'Licensed & Insured Master Contractor',
    primary_button_text: 'Explore Completed Projects',
    primary_button_link: '#projects',
    secondary_button_text: 'Request an Accurate Quote',
    secondary_button_link: '#quote',
    image_url: 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1920&q=80',
    is_published: true
  },
  about: {
    id: 'sec-about-01',
    section_key: 'about',
    title: 'Decades of Unyielding Craftsmanship and Engineering Integrity',
    subtitle: 'About Mohammad Mahfooz',
    content: 'Mohammad Mahfooz leads one of the region\'s premier contracting operations, recognized for turning ambitious architectural blueprints into enduring, precision-engineered structures. With hands-on leadership at every stage—from deep foundation geotechnical analysis to structural framing and bespoke luxury finishes—Mohammad Mahfooz guarantees transparency, unbending safety protocols, and rigorous quality benchmarks.',
    badge_text: 'Contractor Leadership',
    primary_button_text: 'Our Core Services',
    primary_button_link: '#services',
    secondary_button_text: 'Contact Directly',
    secondary_button_link: '#contact',
    image_url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    secondary_image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    extra_data: {
      philosophy: 'Structural integrity is never a compromise. We build as if our own name is etched into every cubic meter of concrete.',
      certifications: ['Licensed General Contractor Class A', 'OSHA 30 Certified Supervisor', 'Master Structural Specialist']
    },
    is_published: true
  },
  how_we_work: {
    id: 'sec-work-01',
    section_key: 'how_we_work',
    title: 'A Disciplined, Transparent 4-Stage Construction Protocol',
    subtitle: 'Our Proven Workflow',
    content: 'We remove uncertainty from the building process through stringent project management, real-time photographic site updates, and clear milestone checkpoints.',
    badge_text: 'Engineering Governance',
    primary_button_text: 'Get an Estimate',
    primary_button_link: '#quote',
    image_url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
    is_published: true
  }
};

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-01',
    metric_value: '18+',
    label: 'Years of Master Leadership',
    description: 'Over 18 years commanding premier residential and commercial sites.',
    icon_name: 'Award',
    display_order: 1,
    is_published: true
  },
  {
    id: 'ach-02',
    metric_value: '240+',
    label: 'Completed Projects',
    description: 'Delivered on schedule and strictly on budget.',
    icon_name: 'Building2',
    display_order: 2,
    is_published: true
  },
  {
    id: 'ach-03',
    metric_value: '1.2M+',
    label: 'Square Feet Built',
    description: 'Encompassing custom luxury villas, office plazas, and industrial facilities.',
    icon_name: 'Ruler',
    display_order: 3,
    is_published: true
  },
  {
    id: 'ach-04',
    metric_value: '100%',
    label: 'Safety Record Standards',
    description: 'OSHA compliant, zero structural failures, uncompromising site protocols.',
    icon_name: 'ShieldCheck',
    display_order: 4,
    is_published: true
  }
];

export const INITIAL_SERVICES: Service[] = [
  {
    id: 'srv-01',
    title: 'Bespoke Luxury Residences',
    short_description: 'Full-service turnkey general contracting for custom estates, villas, and modern architectural residences.',
    detailed_description: 'From preliminary foundation engineering and structural framing to hand-selected luxury finishes, we deliver homes built to the highest architectural standards with dedicated superintendent supervision.',
    features: [
      'Seismic-engineered deep foundations',
      'Structural steel & reinforced concrete frames',
      'Architectural glazing & exterior facades',
      'Smart MEP (Mechanical, Electrical, Plumbing) integration',
      'Custom stone, travertine, and fine millwork'
    ],
    icon_name: 'Home',
    image_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
    display_order: 1,
    is_published: true
  },
  {
    id: 'srv-02',
    title: 'Commercial Development & Plazas',
    short_description: 'Corporate headquarters, retail centers, and multi-tenant commercial facilities engineered for longevity.',
    detailed_description: 'Comprehensive commercial construction adhering to tight deadline controls, strict municipal codes, ADA compliance, and high-efficiency building envelopes.',
    features: [
      'Accelerated critical-path scheduling',
      'Commercial curtain wall & facade systems',
      'High-capacity HVAC and industrial electrical systems',
      'Tenant buildouts & interior acoustic treatments',
      'Comprehensive safety & fire suppression compliance'
    ],
    icon_name: 'Building2',
    image_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
    display_order: 2,
    is_published: true
  },
  {
    id: 'srv-03',
    title: 'Structural Renovation & Retrofitting',
    short_description: 'Heavy structural alterations, seismic retrofits, foundation repairs, and historic restorations.',
    detailed_description: 'We specialize in high-complexity structural modifications, removing load-bearing walls, replacing degraded beams, and modernizing heritage properties with modern steel structures.',
    features: [
      'Load-bearing reconfiguration & open-concept steel framing',
      'Foundation underpinning & seismic retrofitting',
      'Historic masonry restoration & conservation',
      'Vertical & horizontal floor additions',
      'Structural peer review & stamped calculations'
    ],
    icon_name: 'Hammer',
    image_url: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=900&q=80',
    display_order: 3,
    is_published: true
  },
  {
    id: 'srv-04',
    title: 'Turnkey Construction Management',
    short_description: 'End-to-end owner representation, vendor coordination, cost engineering, and QA inspections.',
    detailed_description: 'Transparent management with weekly drone inspections, guaranteed maximum price (GMP) contracts, and direct accountability from permit acquisition to key handover.',
    features: [
      'Transparent itemized Bill of Quantities (BOQ)',
      'Subcontractor vetting and compliance auditing',
      'Weekly progress logs and client photo dashboard',
      'Permit expediting and municipal signoffs',
      'Comprehensive 2-year workmanship warranty'
    ],
    icon_name: 'ClipboardCheck',
    image_url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',
    display_order: 4,
    is_published: true
  }
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-01',
    title: 'The Obsidian Heights Villa',
    slug: 'obsidian-heights-villa',
    category: 'Residential',
    description: 'A 7,800 sq ft modern cantilevered estate engineered with exposed structural steel and floor-to-ceiling panoramic glass.',
    full_details: 'Constructed on a challenging 30-degree incline, this residence required deep bedrock micro-piles and post-tensioned cantilevered concrete slabs. Features include an infinity-edge pool, geothermal climate control, and custom Italian travertine cladding.',
    location: 'West Hills Heights',
    client_name: 'Private Estate Client',
    completion_year: '2025',
    area_sqft: 7800,
    cover_image_url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    is_featured: true,
    is_published: true,
    order_index: 1,
    photos: [
      {
        id: 'photo-01-1',
        project_id: 'proj-01',
        image_url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
        caption: 'Front exterior cantilever and architectural entry',
        alt_text: 'Obsidian Heights Villa exterior view',
        is_cover: true,
        display_order: 1
      },
      {
        id: 'photo-01-2',
        project_id: 'proj-01',
        image_url: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80',
        caption: 'Double-height great room with acoustic ceiling',
        alt_text: 'Villa luxury living room',
        is_cover: false,
        display_order: 2
      },
      {
        id: 'photo-01-3',
        project_id: 'proj-01',
        image_url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
        caption: 'Cantilevered pool terrace and outdoor entertainment pavilion',
        alt_text: 'Pool terrace overlooking hills',
        is_cover: false,
        display_order: 3
      }
    ]
  },
  {
    id: 'proj-02',
    title: 'AeroTech Commercial Plaza',
    slug: 'aerotech-commercial-plaza',
    category: 'Commercial',
    description: 'A 34,000 sq ft 4-story commercial office and retail pavilion engineered with sustainable composite structural steel.',
    full_details: 'Delivered two months ahead of schedule with zero safety incidents. Engineered with double-glazed low-E curtain wall facades, rooftop solar arrays, and high-load floor slabs for tech operations.',
    location: 'Metro Innovation Corridor',
    client_name: 'AeroTech Ventures LLC',
    completion_year: '2024',
    area_sqft: 34000,
    cover_image_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    is_featured: true,
    is_published: true,
    order_index: 2,
    photos: [
      {
        id: 'photo-02-1',
        project_id: 'proj-02',
        image_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
        caption: 'Curtain wall facade and public plaza',
        alt_text: 'Commercial building facade',
        is_cover: true,
        display_order: 1
      },
      {
        id: 'photo-02-2',
        project_id: 'proj-02',
        image_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
        caption: 'Main entrance atrium with custom glass skylight',
        alt_text: 'Commercial atrium interior',
        is_cover: false,
        display_order: 2
      }
    ]
  },
  {
    id: 'proj-03',
    title: 'Heritage Industrial Warehouse Conversion',
    slug: 'heritage-industrial-warehouse-conversion',
    category: 'Renovation',
    description: 'Structural transformation of a 1920s historic brick warehouse into luxury penthouse lofts and creative studios.',
    full_details: 'Complete seismic retrofit including micro-pile foundation reinforcement, interior steel moment framing, sound transmission class (STC) 60 acoustic separations, and precision brick restoration.',
    location: 'Old Port District',
    client_name: 'Urban Loft Partners',
    completion_year: '2024',
    area_sqft: 14500,
    cover_image_url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
    is_featured: true,
    is_published: true,
    order_index: 3,
    photos: [
      {
        id: 'photo-03-1',
        project_id: 'proj-03',
        image_url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
        caption: 'Preserved timber beams and modern steel staircase',
        alt_text: 'Industrial loft interior',
        is_cover: true,
        display_order: 1
      },
      {
        id: 'photo-03-2',
        project_id: 'proj-03',
        image_url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
        caption: 'Rooftop penthouse terrace with structural pergola',
        alt_text: 'Penthouse rooftop terrace',
        is_cover: false,
        display_order: 2
      }
    ]
  },
  {
    id: 'proj-04',
    title: 'Kensington Minimalist Villa',
    slug: 'kensington-minimalist-villa',
    category: 'Residential',
    description: 'An architectural residence emphasizing board-formed concrete, cantilevered master suites, and seamless indoor-outdoor flow.',
    full_details: 'Included 22-foot high soil-retaining structures, architectural concrete walls with tie-rod finish, and underfloor radiant heating throughout.',
    location: 'Kensington Hills',
    client_name: 'Private Client',
    completion_year: '2023',
    area_sqft: 5400,
    cover_image_url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    is_featured: false,
    is_published: true,
    order_index: 4,
    photos: [
      {
        id: 'photo-04-1',
        project_id: 'proj-04',
        image_url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
        caption: 'Board-formed concrete facade and courtyard',
        alt_text: 'Kensington Villa front',
        is_cover: true,
        display_order: 1
      }
    ]
  }
];

export const INITIAL_LOCATIONS: ServiceLocation[] = [
  {
    id: 'loc-01',
    city_name: 'Metropolitan Core & Financial District',
    state_region: 'Central Zone',
    coverage_description: 'High-rise tenant improvements, corporate plazas, and municipal contracting.',
    is_active: true,
    display_order: 1
  },
  {
    id: 'loc-02',
    city_name: 'West Hills & Private Estates',
    state_region: 'West District',
    coverage_description: 'Custom estate builds, hillside cantilevered villas, and deep foundation engineering.',
    is_active: true,
    display_order: 2
  },
  {
    id: 'loc-03',
    city_name: 'Northern Technology Corridor',
    state_region: 'North Suburbs',
    coverage_description: 'Commercial facilities, tech office campuses, and warehouse conversions.',
    is_active: true,
    display_order: 3
  },
  {
    id: 'loc-04',
    city_name: 'South Coastal & Harbor District',
    state_region: 'Coastal Area',
    coverage_description: 'Marine-grade concrete structures, coastal luxury residences, and storm-hardened framing.',
    is_active: true,
    display_order: 4
  }
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-01',
    client_name: 'David Sterling',
    client_role_company: 'Managing Partner, Sterling Development Group',
    project_type: 'Commercial Office Plaza',
    rating: 5,
    review_text: 'Mohammad Mahfooz operates with the rigorous precision of a structural engineer and the aesthetic discretion of a master builder. Our 34,000 sq ft plaza was delivered ahead of schedule and with complete financial transparency.',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    is_published: true,
    display_order: 1
  },
  {
    id: 'test-02',
    client_name: 'Elena Rostova',
    client_role_company: 'Architect & Estate Owner',
    project_type: 'Bespoke Modern Villa',
    rating: 5,
    review_text: 'Building our hillside home was structurally daunting until Mohammad took over. His daily photo reports, strict subcontractor quality standards, and deep knowledge of concrete cantilevers resulted in a masterpiece.',
    avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    is_published: true,
    display_order: 2
  },
  {
    id: 'test-03',
    client_name: 'Marcus Vance',
    client_role_company: 'Director of Assets, Heritage Property Trust',
    project_type: 'Historic Warehouse Retrofit',
    rating: 5,
    review_text: 'Preserving century-old brickwork while installing steel moment frames requires exceptional technical acumen. Mahfooz anticipated complications before they surfaced and saved us tens of thousands in contingencies.',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    is_published: true,
    display_order: 3
  }
];

export const INITIAL_INQUIRIES: QuoteInquiry[] = [
  {
    id: 'inq-01',
    customer_name: 'Alexander Wright',
    phone_number: '+1 (555) 492-3301',
    email: 'a.wright@estatecorp.com',
    project_location: 'West Hills Heights',
    construction_type: 'Residential Custom Build',
    estimated_budget: formatINRRange(1500000, 2500000),
    plot_area: '12,500 sq ft',
    requirements: 'Interested in constructing a 2-story modern residence with an infinity pool and steel-framed great room. Have architectural sketches ready for review.',
    status: 'new',
    admin_notes: 'Client has CAD drawings. Schedule consultation site visit for Tuesday.',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'inq-02',
    customer_name: 'Sarah Jenkins',
    phone_number: '+1 (555) 891-2244',
    email: 'sjenkins@techventures.io',
    project_location: 'Metro Innovation Corridor',
    construction_type: 'Commercial Renovation',
    estimated_budget: formatINRRange(500000, 1000000),
    plot_area: '8,000 sq ft',
    requirements: 'Need complete interior demolition and open-plan structural retrofit for our software firm headquarters. Required move-in within 6 months.',
    status: 'in_review',
    admin_notes: 'Sent preliminary proposal estimate and schedule outline.',
    created_at: new Date(Date.now() - 3600000 * 28).toISOString()
  }
];
