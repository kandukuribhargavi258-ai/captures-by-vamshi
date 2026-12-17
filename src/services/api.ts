import type {
  AdminOverview,
  AdminUser,
  BookingRecord,
  BootstrapPayload,
  ContactMessage,
  PortfolioCategory,
  PortfolioImage,
  ServicePackage,
  TestimonialItem,
  VideoFilm,
  WebsiteSettings,
} from '../types/studio';

const TOKEN_KEY = 'cbv_admin_token_cache';

export function getCachedToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setCachedToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage failures
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const cachedToken = getCachedToken();
  if (cachedToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${cachedToken}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      typeof data === 'object' && data && 'error' in data
        ? String((data as { error: string }).error)
        : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data as T;
}

export const studioApi = {
  // Public
  getBootstrap: () => request<BootstrapPayload>('/api/public/bootstrap'),
  getPortfolio: (category?: string) => {
    const qs = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    return request<{ items: PortfolioImage[]; categories: PortfolioCategory[] }>(`/api/public/portfolio${qs}`);
  },
  getFilms: (category?: string) => {
    const qs = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    return request<{ items: VideoFilm[] }>(`/api/public/films${qs}`);
  },
  getServices: () => request<{ items: ServicePackage[] }>('/api/public/services'),
  getTestimonials: () => request<{ items: TestimonialItem[] }>('/api/public/testimonials'),
  createBooking: (payload: {
    customerName: string;
    email: string;
    phone: string;
    serviceId: string;
    eventDate: string;
    eventLocation: string;
    eventType: string;
    estimatedBudget: string;
    additionalRequirements: string;
  }) =>
    request<{ message: string; booking: BookingRecord }>('/api/public/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  lookupBookingStatus: (code: string, contact: string) =>
    request<{ booking: BookingRecord }>(
      `/api/public/bookings/status?code=${encodeURIComponent(code)}&contact=${encodeURIComponent(contact)}`
    ),
  sendContactMessage: (payload: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }) =>
    request<{ message: string; id: string }>('/api/public/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Auth
  login: async (email: string, password: string) => {
    const res = await request<{ token: string; user: AdminUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setCachedToken(res.token);
    return res;
  },
  logout: async () => {
    setCachedToken(null);
    return request<{ message: string }>('/api/auth/logout', { method: 'POST' });
  },
  getMe: () => request<{ user: AdminUser }>('/api/auth/me'),
  updateProfile: (payload: { fullName: string; email: string; bio: string; avatarUrl: string }) =>
    request<{ message: string; user: AdminUser }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>('/api/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  // Admin Overview
  getAdminOverview: () => request<AdminOverview>('/api/admin/overview'),

  // Admin Gallery
  getAdminPortfolio: () => request<{ items: PortfolioImage[] }>('/api/admin/portfolio'),
  getAdminCategories: () => request<{ items: PortfolioCategory[] }>('/api/admin/categories'),
  createAdminCategory: (name: string, description: string) =>
    request<{ item: PortfolioCategory }>('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    }),
  uploadPortfolioImages: (formData: FormData) =>
    request<{ message: string; items: PortfolioImage[] }>('/api/admin/portfolio', {
      method: 'POST',
      body: formData,
    }),
  updatePortfolioImage: (id: string, data: FormData | Record<string, unknown>) =>
    request<{ item: PortfolioImage }>(`/api/admin/portfolio/${id}`, {
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  reorderPortfolioImages: (orderedIds: string[]) =>
    request<{ message: string }>('/api/admin/portfolio/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ orderedIds }),
    }),
  deletePortfolioImage: (id: string) =>
    request<{ message: string }>(`/api/admin/portfolio/${id}`, { method: 'DELETE' }),

  // Admin Videos
  getAdminVideos: () => request<{ items: VideoFilm[] }>('/api/admin/videos'),
  createAdminVideo: (formData: FormData) =>
    request<{ item: VideoFilm }>('/api/admin/videos', {
      method: 'POST',
      body: formData,
    }),
  updateAdminVideo: (id: string, data: FormData | Record<string, unknown>) =>
    request<{ item: VideoFilm }>(`/api/admin/videos/${id}`, {
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  deleteAdminVideo: (id: string) =>
    request<{ message: string }>(`/api/admin/videos/${id}`, { method: 'DELETE' }),

  // Admin Services
  getAdminServices: () => request<{ items: ServicePackage[] }>('/api/admin/services'),
  createAdminService: (formData: FormData) =>
    request<{ item: ServicePackage }>('/api/admin/services', {
      method: 'POST',
      body: formData,
    }),
  updateAdminService: (id: string, data: FormData | Record<string, unknown>) =>
    request<{ item: ServicePackage }>(`/api/admin/services/${id}`, {
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  deleteAdminService: (id: string) =>
    request<{ message: string }>(`/api/admin/services/${id}`, { method: 'DELETE' }),

  // Admin Bookings
  getAdminBookings: (params?: { search?: string; status?: string; date?: string }) => {
    const sp = new URLSearchParams();
    if (params?.search) sp.set('search', params.search);
    if (params?.status && params.status !== 'All') sp.set('status', params.status);
    if (params?.date) sp.set('date', params.date);
    const qs = sp.toString() ? `?${sp.toString()}` : '';
    return request<{ items: BookingRecord[] }>(`/api/admin/bookings${qs}`);
  },
  updateAdminBooking: (id: string, payload: Record<string, unknown>) =>
    request<{ item: BookingRecord }>(`/api/admin/bookings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteAdminBooking: (id: string) =>
    request<{ message: string }>(`/api/admin/bookings/${id}`, { method: 'DELETE' }),

  // Admin Messages
  getAdminMessages: () => request<{ items: ContactMessage[] }>('/api/admin/messages'),
  toggleMessageRead: (id: string, isRead?: boolean) =>
    request<{ item: ContactMessage }>(`/api/admin/messages/${id}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ isRead }),
    }),
  deleteAdminMessage: (id: string) =>
    request<{ message: string }>(`/api/admin/messages/${id}`, { method: 'DELETE' }),

  // Admin Testimonials
  getAdminTestimonials: () => request<{ items: TestimonialItem[] }>('/api/admin/testimonials'),
  createAdminTestimonial: (payload: Record<string, unknown>) =>
    request<{ item: TestimonialItem }>('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateAdminTestimonial: (id: string, payload: Record<string, unknown>) =>
    request<{ item: TestimonialItem }>(`/api/admin/testimonials/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteAdminTestimonial: (id: string) =>
    request<{ message: string }>(`/api/admin/testimonials/${id}`, { method: 'DELETE' }),

  // Admin Settings
  getAdminSettings: () => request<{ settings: WebsiteSettings }>('/api/admin/settings'),
  updateAdminSettings: (data: FormData | Partial<WebsiteSettings>) =>
    request<{ message: string; settings: WebsiteSettings }>('/api/admin/settings', {
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
};

export function formatINR(amount: number, currency = 'INR'): string {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
}

export function buildWhatsAppUrl(phone: string, prefill: string, customNote?: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const text = customNote ? `${prefill} ${customNote}` : prefill;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}
