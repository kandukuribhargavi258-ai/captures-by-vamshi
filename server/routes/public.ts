import crypto from 'node:crypto';
import { Router } from 'express';
import { db } from '../db.ts';
import { bookingCreateSchema, contactCreateSchema } from '../validators.ts';

export const publicRouter = Router();

function formatBooleanFields<T extends Record<string, unknown>>(row: T): T {
  const copy = { ...row } as Record<string, unknown>;
  if ('is_featured' in copy) copy.is_featured = Boolean(copy.is_featured);
  if ('is_published' in copy) copy.is_published = Boolean(copy.is_published);
  if ('is_active' in copy) copy.is_active = Boolean(copy.is_active);
  if ('is_read' in copy) copy.is_read = Boolean(copy.is_read);
  return copy as T;
}

publicRouter.get('/bootstrap', (_req, res) => {
  const settings = db.prepare('SELECT * FROM website_settings WHERE id = ?').get('studio_default');
  const categories = db
    .prepare('SELECT * FROM portfolio_categories WHERE is_active = 1 ORDER BY sort_order ASC, name ASC')
    .all()
    .map((r) => formatBooleanFields(r as Record<string, unknown>));
  const featuredPortfolio = db
    .prepare(
      'SELECT * FROM portfolio_images WHERE is_published = 1 AND is_featured = 1 ORDER BY sort_order ASC, created_at DESC LIMIT 12'
    )
    .all()
    .map((r) => formatBooleanFields(r as Record<string, unknown>));
  const allPortfolioPreview = db
    .prepare('SELECT * FROM portfolio_images WHERE is_published = 1 ORDER BY sort_order ASC, created_at DESC LIMIT 24')
    .all()
    .map((r) => formatBooleanFields(r as Record<string, unknown>));
  const featuredFilms = db
    .prepare('SELECT * FROM videos WHERE is_published = 1 ORDER BY is_featured DESC, sort_order ASC, created_at DESC LIMIT 6')
    .all()
    .map((r) => formatBooleanFields(r as Record<string, unknown>));
  const services = db
    .prepare('SELECT * FROM services WHERE is_active = 1 ORDER BY is_featured DESC, sort_order ASC, title ASC')
    .all()
    .map((r) => formatBooleanFields(r as Record<string, unknown>));
  const testimonials = db
    .prepare('SELECT * FROM testimonials WHERE is_published = 1 ORDER BY is_featured DESC, sort_order ASC, created_at DESC')
    .all()
    .map((r) => formatBooleanFields(r as Record<string, unknown>));

  res.json({
    settings,
    categories,
    featuredPortfolio,
    portfolioPreview: allPortfolioPreview,
    featuredFilms,
    services,
    testimonials,
  });
});

publicRouter.get('/settings', (_req, res) => {
  const settings = db.prepare('SELECT * FROM website_settings WHERE id = ?').get('studio_default');
  res.json({ settings });
});

publicRouter.get('/portfolio', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const featured = req.query.featured === 'true';

  let sql = 'SELECT * FROM portfolio_images WHERE is_published = 1';
  const params: Array<string | number> = [];

  if (category && category !== 'All') {
    sql += ' AND category_name = ?';
    params.push(category);
  }
  if (featured) {
    sql += ' AND is_featured = 1';
  }
  sql += ' ORDER BY sort_order ASC, created_at DESC';

  const items = db
    .prepare(sql)
    .all(...params)
    .map((r) => formatBooleanFields(r as Record<string, unknown>));

  const categories = db
    .prepare('SELECT * FROM portfolio_categories WHERE is_active = 1 ORDER BY sort_order ASC, name ASC')
    .all()
    .map((r) => formatBooleanFields(r as Record<string, unknown>));

  res.json({ items, categories });
});

publicRouter.get('/films', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const featured = req.query.featured === 'true';

  let sql = 'SELECT * FROM videos WHERE is_published = 1';
  const params: Array<string | number> = [];

  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (featured) {
    sql += ' AND is_featured = 1';
  }
  sql += ' ORDER BY is_featured DESC, sort_order ASC, created_at DESC';

  const items = db
    .prepare(sql)
    .all(...params)
    .map((r) => formatBooleanFields(r as Record<string, unknown>));

  res.json({ items });
});

publicRouter.get('/services', (_req, res) => {
  const items = db
    .prepare('SELECT * FROM services WHERE is_active = 1 ORDER BY sort_order ASC, is_featured DESC, title ASC')
    .all()
    .map((r) => formatBooleanFields(r as Record<string, unknown>));
  res.json({ items });
});

publicRouter.get('/testimonials', (_req, res) => {
  const items = db
    .prepare('SELECT * FROM testimonials WHERE is_published = 1 ORDER BY is_featured DESC, sort_order ASC, created_at DESC')
    .all()
    .map((r) => formatBooleanFields(r as Record<string, unknown>));
  res.json({ items });
});

function generateUniqueBookingCode(): string {
  const year = new Date().getFullYear();
  for (let i = 0; i < 10; i++) {
    const rand = crypto.randomInt(1000, 9999);
    const code = `CBV-${year}-${rand}`;
    const exists = db.prepare('SELECT id FROM bookings WHERE booking_code = ?').get(code);
    if (!exists) return code;
  }
  return `CBV-${year}-${Date.now().toString().slice(-5)}`;
}

publicRouter.post('/bookings', (req, res) => {
  const parsed = bookingCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid booking data.',
      issues: parsed.error.issues,
    });
    return;
  }

  const data = parsed.data;
  const service = db
    .prepare('SELECT id, title FROM services WHERE id = ? AND is_active = 1')
    .get(data.serviceId) as { id: string; title: string } | undefined;

  if (!service) {
    res.status(400).json({ error: 'Selected service is unavailable or inactive. Please choose another service.' });
    return;
  }

  const id = crypto.randomUUID();
  const bookingCode = generateUniqueBookingCode();

  db.prepare(`
    INSERT INTO bookings (
      id, booking_code, customer_name, email, phone, service_id, service_title,
      event_date, event_location, event_type, estimated_budget, additional_requirements, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')
  `).run(
    id,
    bookingCode,
    data.customerName,
    data.email,
    data.phone,
    service.id,
    service.title,
    data.eventDate,
    data.eventLocation,
    data.eventType,
    data.estimatedBudget,
    data.additionalRequirements || ''
  );

  const created = db
    .prepare(
      'SELECT id, booking_code, customer_name, service_title, event_date, event_location, event_type, estimated_budget, status, created_at FROM bookings WHERE id = ?'
    )
    .get(id);

  res.status(201).json({
    message: 'Your booking request has been received by CAPTURES BY VAMSHI.',
    booking: created,
  });
});

publicRouter.get('/bookings/status', (req, res) => {
  const code = typeof req.query.code === 'string' ? req.query.code.trim().toUpperCase() : '';
  const contact = typeof req.query.contact === 'string' ? req.query.contact.trim().toLowerCase() : '';

  if (!code || !contact) {
    res.status(400).json({ error: 'Please provide both your Booking ID and email or phone number.' });
    return;
  }

  const row = db
    .prepare(
      `SELECT booking_code, customer_name, service_title, event_date, event_location, event_type, status, created_at, updated_at
       FROM bookings
       WHERE UPPER(booking_code) = ? AND (LOWER(email) = ? OR REPLACE(phone, ' ', '') = ?)`
    )
    .get(code, contact, contact.replace(/\s+/g, ''));

  if (!row) {
    res.status(404).json({ error: 'No matching booking found. Please verify your Booking ID and contact info.' });
    return;
  }

  res.json({ booking: row });
});

publicRouter.post('/contact', (req, res) => {
  const parsed = contactCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please check your message details.',
      issues: parsed.error.issues,
    });
    return;
  }

  const id = crypto.randomUUID();
  const { name, email, phone, subject, message } = parsed.data;

  db.prepare(`
    INSERT INTO contact_messages (id, name, email, phone, subject, message, is_read)
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `).run(id, name, email, phone || '', subject || 'Studio Enquiry', message);

  res.status(201).json({
    message: 'Thank you for reaching out. Vamshi Teja will respond shortly.',
    id,
  });
});
