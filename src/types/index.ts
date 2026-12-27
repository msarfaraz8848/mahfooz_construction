export type ProjectCategory = 'Residential' | 'Commercial' | 'Renovation' | 'Industrial' | 'Other';

export interface ProjectPhoto {
  id: string;
  project_id: string;
  image_url: string;
  thumbnail_url?: string;
  caption?: string;
  alt_text?: string;
  is_cover: boolean;
  display_order: number;
  created_at?: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  description: string;
  full_details?: string;
  location: string;
  client_name?: string;
  completion_year: string;
  area_sqft?: number;
  cover_image_url: string;
  is_featured: boolean;
  is_published: boolean;
  order_index: number;
  photos?: ProjectPhoto[];
  created_at?: string;
  updated_at?: string;
}

export interface Service {
  id: string;
  title: string;
  short_description: string;
  detailed_description?: string;
  features: string[];
  icon_name: string;
  image_url?: string;
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Achievement {
  id: string;
  metric_value: string;
  label: string;
  description?: string;
  icon_name: string;
  display_order: number;
  is_published: boolean;
  created_at?: string;
}

export interface ServiceLocation {
  id: string;
  city_name: string;
  state_region: string;
  coverage_description?: string;
  is_active: boolean;
  display_order: number;
  created_at?: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  client_role_company?: string;
  project_type?: string;
  rating: number;
  review_text: string;
  avatar_url?: string;
  is_published: boolean;
  display_order: number;
  created_at?: string;
}

export type InquiryStatus = 'new' | 'in_review' | 'contacted' | 'estimated' | 'archived';

export interface QuoteInquiry {
  id: string;
  customer_name: string;
  phone_number: string;
  email?: string;
  project_location: string;
  construction_type: string;
  estimated_budget?: string;
  plot_area?: string;
  requirements: string;
  status: InquiryStatus;
  admin_notes?: string;
  created_at: string;
  updated_at?: string;
}

export interface WebsiteSettings {
  id: string;
  site_name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  working_hours: string;
  google_maps_url?: string;
  primary_accent_color: string;
  hero_cta_text: string;
  logo_url?: string;
  updated_at?: string;
}

export interface WebsiteSection {
  id: string;
  section_key: string;
  title: string;
  subtitle?: string;
  content?: string;
  badge_text?: string;
  primary_button_text?: string;
  primary_button_link?: string;
  secondary_button_text?: string;
  secondary_button_link?: string;
  image_url?: string;
  secondary_image_url?: string;
  extra_data?: Record<string, any>;
  is_published: boolean;
  updated_at?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'superadmin';
  created_at?: string;
}
