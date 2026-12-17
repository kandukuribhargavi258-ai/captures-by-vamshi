import { z } from 'zod';

export const BOOKING_STATUSES = [
  'New',
  'Pending',
  'Contacted',
  'Confirmed',
  'Completed',
  'Cancelled',
] as const;

export const FILM_CATEGORIES = [
  'Wedding Films',
  'Pre-Wedding Films',
  'Cinematic Highlights',
  'Event Films',
  'Short Video Reels',
] as const;

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  email: z.string().trim().email('Please provide a valid email address.'),
  bio: z.string().trim().max(1000).optional().default(''),
  avatarUrl: z.string().trim().max(1000).optional().default(''),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters.')
    .max(128),
});

export const bookingCreateSchema = z.object({
  customerName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, 'Please enter a valid phone number.'),
  serviceId: z.string().trim().min(1, 'Please select a photography or film service.'),
  eventDate: z.string().trim().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Please select a valid event date.',
  }),
  eventLocation: z.string().trim().min(2, 'Event location is required.').max(200),
  eventType: z.string().trim().min(2, 'Event type is required.').max(120),
  estimatedBudget: z.string().trim().min(2, 'Estimated budget is required.').max(120),
  additionalRequirements: z.string().trim().max(2500).optional().default(''),
});

export const bookingUpdateSchema = z.object({
  customerName: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().min(7).max(25).optional(),
  serviceTitle: z.string().trim().min(2).max(150).optional(),
  eventDate: z.string().trim().optional(),
  eventLocation: z.string().trim().min(2).max(200).optional(),
  eventType: z.string().trim().min(2).max(120).optional(),
  estimatedBudget: z.string().trim().min(2).max(120).optional(),
  additionalRequirements: z.string().trim().max(2500).optional(),
  status: z.enum(BOOKING_STATUSES).optional(),
  adminNotes: z.string().trim().max(3000).optional(),
});

export const contactCreateSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(120),
  email: z.string().trim().email('Please provide a valid email address.'),
  phone: z.string().trim().max(25).optional().default(''),
  subject: z.string().trim().max(150).optional().default('Studio Enquiry'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2, 'Service title is required.').max(150),
  description: z.string().trim().min(10, 'Description is required.').max(2000),
  coverImage: z.string().trim().min(1, 'Cover photograph is required.').max(1000).optional(),
  startingPrice: z.coerce.number().min(0, 'Starting price must be 0 or greater.'),
  currency: z.string().trim().max(10).optional().default('INR'),
  packageDetails: z.string().trim().min(5, 'Package details are required.').max(3000),
  duration: z.string().trim().min(2, 'Duration is required.').max(120),
  deliverables: z.string().trim().min(3, 'Deliverables are required.').max(1500),
  isActive: z.coerce.boolean().optional().default(true),
  isFeatured: z.coerce.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().optional().default(0),
});

export const testimonialSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  eventType: z.string().trim().min(2).max(120),
  location: z.string().trim().max(120).optional().default(''),
  quote: z.string().trim().min(10).max(2000),
  rating: z.coerce.number().int().min(1).max(5).optional().default(5),
  avatarUrl: z.string().trim().max(1000).optional().default(''),
  isFeatured: z.coerce.boolean().optional().default(true),
  isPublished: z.coerce.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().optional().default(0),
});
