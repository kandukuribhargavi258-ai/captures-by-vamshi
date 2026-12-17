export type BookingStatus =
  | 'New'
  | 'Pending'
  | 'Contacted'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

export const BOOKING_STATUSES: BookingStatus[] = [
  'New',
  'Pending',
  'Contacted',
  'Confirmed',
  'Completed',
  'Cancelled',
];

export const FILM_CATEGORIES = [
  'Wedding Films',
  'Pre-Wedding Films',
  'Cinematic Highlights',
  'Event Films',
  'Short Video Reels',
] as const;

export type FilmCategory = (typeof FILM_CATEGORIES)[number];

export interface WebsiteSettings {
  id: string;
  brand_name: string;
  photographer_name: string;
  tagline: string;
  hero_headline: string;
  hero_subtitle: string;
  hero_image_url: string;
  hero_video_url: string;
  phone: string;
  email: string;
  whatsapp_number: string;
  whatsapp_prefill: string;
  business_location: string;
  instagram_url: string;
  youtube_url: string;
  facebook_url: string;
  pinterest_url: string;
  footer_text: string;
  about_profile_image: string;
  about_intro: string;
  about_journey: string;
  about_vision: string;
  about_philosophy: string;
  about_experience: string;
  about_achievements: string;
  about_style: string;
  updated_at?: string;
}

export interface PortfolioCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

export interface PortfolioImage {
  id: string;
  category_id: string | null;
  category_name: string;
  title: string;
  description: string;
  caption: string;
  image_url: string;
  storage_path?: string;
  aspect_ratio: 'portrait' | 'landscape' | 'square';
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export interface VideoFilm {
  id: string;
  title: string;
  description: string;
  category: FilmCategory;
  source_type: 'upload' | 'external';
  video_url: string;
  thumbnail_url: string;
  duration: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export interface ServicePackage {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_image: string;
  starting_price: number;
  currency: string;
  package_details: string;
  duration: string;
  deliverables: string;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
}

export interface BookingRecord {
  id: string;
  booking_code: string;
  customer_name: string;
  email: string;
  phone: string;
  service_id: string | null;
  service_title: string;
  event_date: string;
  event_location: string;
  event_type: string;
  estimated_budget: string;
  additional_requirements: string;
  status: BookingStatus;
  admin_notes: string;
  created_at: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface TestimonialItem {
  id: string;
  client_name: string;
  event_type: string;
  location: string;
  quote: string;
  rating: number;
  avatar_url: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: 'admin' | 'super_admin';
  avatarUrl?: string;
  bio?: string;
}

export interface AdminOverview {
  stats: {
    totalBookings: number;
    newEnquiries: number;
    confirmedBookings: number;
    completedBookings: number;
    totalPortfolioImages: number;
    totalVideos: number;
    activeServices: number;
    unreadMessages: number;
  };
  recentBookings: BookingRecord[];
  recentMessages: ContactMessage[];
}

export interface BootstrapPayload {
  settings: WebsiteSettings;
  categories: PortfolioCategory[];
  featuredPortfolio: PortfolioImage[];
  portfolioPreview: PortfolioImage[];
  featuredFilms: VideoFilm[];
  services: ServicePackage[];
  testimonials: TestimonialItem[];
}
