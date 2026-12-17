import crypto from 'node:crypto';
import { Router } from 'express';
import { requireAdmin } from '../auth.ts';
import { db, slugify } from '../db.ts';
import {
  deleteLocalUploadIfExists,
  toPublicUploadUrl,
  uploadImageMiddleware,
  uploadMediaMiddleware,
} from '../upload.ts';
import {
  BOOKING_STATUSES,
  FILM_CATEGORIES,
  bookingUpdateSchema,
  serviceSchema,
  testimonialSchema,
} from '../validators.ts';

export const adminRouter = Router();
adminRouter.use(requireAdmin);

function formatBooleans<T extends Record<string, unknown>>(row: T): T {
  const copy = { ...row } as Record<string, unknown>;
  if ('is_featured' in copy) copy.is_featured = Boolean(copy.is_featured);
  if ('is_published' in copy) copy.is_published = Boolean(copy.is_published);
  if ('is_active' in copy) copy.is_active = Boolean(copy.is_active);
  if ('is_read' in copy) copy.is_read = Boolean(copy.is_read);
  return copy as T;
}

function parseBool(value: unknown, fallback = false): number {
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string') {
    const v = value.toLowerCase().trim();
    if (v === 'true' || v === '1' || v === 'yes' || v === 'on') return 1;
    if (v === 'false' || v === '0' || v === 'no' || v === 'off') return 0;
  }
  if (typeof value === 'number') return value ? 1 : 0;
  return fallback ? 1 : 0;
}

// ============================================================================
// OVERVIEW STATS
// ============================================================================
adminRouter.get('/overview', (_req, res) => {
  const totalBookings = (db.prepare('SELECT COUNT(*) as c FROM bookings').get() as { c: number }).c;
  const newEnquiries = (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status IN ('New', 'Pending')").get() as { c: number }).c;
  const confirmedBookings = (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'Confirmed'").get() as { c: number }).c;
  const completedBookings = (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'Completed'").get() as { c: number }).c;
  const totalPortfolioImages = (db.prepare('SELECT COUNT(*) as c FROM portfolio_images').get() as { c: number }).c;
  const totalVideos = (db.prepare('SELECT COUNT(*) as c FROM videos').get() as { c: number }).c;
  const activeServices = (db.prepare('SELECT COUNT(*) as c FROM services WHERE is_active = 1').get() as { c: number }).c;
  const unreadMessages = (db.prepare('SELECT COUNT(*) as c FROM contact_messages WHERE is_read = 0').get() as { c: number }).c;

  const recentBookings = db
    .prepare('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 6')
    .all();

  const recentMessages = db
    .prepare('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 5')
    .all()
    .map((m) => formatBooleans(m as Record<string, unknown>));

  res.json({
    stats: {
      totalBookings,
      newEnquiries,
      confirmedBookings,
      completedBookings,
      totalPortfolioImages,
      totalVideos,
      activeServices,
      unreadMessages,
    },
    recentBookings,
    recentMessages,
  });
});

// ============================================================================
// PORTFOLIO CATEGORIES
// ============================================================================
adminRouter.get('/categories', (_req, res) => {
  const items = db
    .prepare('SELECT * FROM portfolio_categories ORDER BY sort_order ASC, name ASC')
    .all()
    .map((r) => formatBooleans(r as Record<string, unknown>));
  res.json({ items });
});

adminRouter.post('/categories', (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
  if (name.length < 2) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }

  const id = crypto.randomUUID();
  const slug = slugify(name);
  try {
    db.prepare(
      'INSERT INTO portfolio_categories (id, name, slug, description, sort_order, is_active) VALUES (?, ?, ?, ?, ?, 1)'
    ).run(id, name, slug, description, Number(req.body.sortOrder) || 99);
    const created = db.prepare('SELECT * FROM portfolio_categories WHERE id = ?').get(id);
    res.status(201).json({ item: formatBooleans(created as Record<string, unknown>) });
  } catch {
    res.status(409).json({ error: 'A category with that name already exists.' });
  }
});

// ============================================================================
// PORTFOLIO GALLERY MANAGEMENT
// ============================================================================
adminRouter.get('/portfolio', (_req, res) => {
  const items = db
    .prepare('SELECT * FROM portfolio_images ORDER BY sort_order ASC, created_at DESC')
    .all()
    .map((r) => formatBooleans(r as Record<string, unknown>));
  res.json({ items });
});

adminRouter.post('/portfolio', uploadImageMiddleware.array('images', 20), (req, res) => {
  const files = (req.files as Express.Multer.File[]) || [];
  const externalUrl = typeof req.body.imageUrl === 'string' ? req.body.imageUrl.trim() : '';

  if (files.length === 0 && !externalUrl) {
    res.status(400).json({ error: 'Please upload at least one image file or provide an image URL.' });
    return;
  }

  const categoryName = typeof req.body.categoryName === 'string' ? req.body.categoryName.trim() : '';
  if (!categoryName) {
    res.status(400).json({ error: 'Please select a portfolio category.' });
    return;
  }

  const catRow = db
    .prepare('SELECT id, name FROM portfolio_categories WHERE name = ?')
    .get(categoryName) as { id: string; name: string } | undefined;

  const baseTitle = typeof req.body.title === 'string' ? req.body.title.trim() : '';
  const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
  const caption = typeof req.body.caption === 'string' ? req.body.caption.trim() : '';
  const aspectRatio = typeof req.body.aspectRatio === 'string' ? req.body.aspectRatio.trim() : 'portrait';
  const isFeatured = parseBool(req.body.isFeatured, false);
  const isPublished = parseBool(req.body.isPublished, true);

  const maxSortRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) as maxOrder FROM portfolio_images').get() as {
    maxOrder: number;
  };
  let nextSort = (maxSortRow?.maxOrder || 0) + 1;

  let titlesList: string[] = [];
  if (typeof req.body.titlesJson === 'string') {
    try {
      const parsed = JSON.parse(req.body.titlesJson);
      if (Array.isArray(parsed)) titlesList = parsed.map(String);
    } catch {
      // ignore invalid JSON
    }
  }

  const insertStmt = db.prepare(`
    INSERT INTO portfolio_images (
      id, category_id, category_name, title, description, caption,
      image_url, storage_path, aspect_ratio, is_featured, is_published, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const createdItems: Array<Record<string, unknown>> = [];

  if (files.length > 0) {
    files.forEach((file, idx) => {
      const { publicUrl, storagePath } = toPublicUploadUrl(file);
      const id = crypto.randomUUID();
      const inferredTitle =
        titlesList[idx]?.trim() ||
        (files.length === 1 && baseTitle ? baseTitle : file.originalname.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
      insertStmt.run(
        id,
        catRow?.id || null,
        categoryName,
        inferredTitle || `${categoryName} Frame`,
        description,
        caption,
        publicUrl,
        storagePath,
        aspectRatio,
        isFeatured,
        isPublished,
        nextSort++
      );
      const row = db.prepare('SELECT * FROM portfolio_images WHERE id = ?').get(id);
      if (row) createdItems.push(formatBooleans(row as Record<string, unknown>));
    });
  } else {
    const id = crypto.randomUUID();
    insertStmt.run(
      id,
      catRow?.id || null,
      categoryName,
      baseTitle || `${categoryName} Frame`,
      description,
      caption,
      externalUrl,
      '',
      aspectRatio,
      isFeatured,
      isPublished,
      nextSort++
    );
    const row = db.prepare('SELECT * FROM portfolio_images WHERE id = ?').get(id);
    if (row) createdItems.push(formatBooleans(row as Record<string, unknown>));
  }

  res.status(201).json({
    message: `${createdItems.length} photograph${createdItems.length > 1 ? 's' : ''} added to gallery.`,
    items: createdItems,
  });
});

adminRouter.patch('/portfolio/reorder', (req, res) => {
  const orderedIds = Array.isArray(req.body.orderedIds) ? (req.body.orderedIds as string[]) : [];
  if (orderedIds.length === 0) {
    res.status(400).json({ error: 'orderedIds array is required.' });
    return;
  }

  const updateStmt = db.prepare("UPDATE portfolio_images SET sort_order = ?, updated_at = datetime('now') WHERE id = ?");
  db.exec('BEGIN');
  try {
    orderedIds.forEach((id, idx) => {
      updateStmt.run(idx + 1, id);
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  res.json({ message: 'Gallery order updated.' });
});

adminRouter.put('/portfolio/:id', uploadImageMiddleware.single('image'), (req, res) => {
  const existing = db
    .prepare('SELECT * FROM portfolio_images WHERE id = ?')
    .get(String(req.params.id)) as Record<string, unknown> | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Portfolio image not found.' });
    return;
  }

  const categoryName =
    typeof req.body.categoryName === 'string' && req.body.categoryName.trim()
      ? req.body.categoryName.trim()
      : String(existing.category_name);

  const catRow = db
    .prepare('SELECT id FROM portfolio_categories WHERE name = ?')
    .get(categoryName) as { id: string } | undefined;

  let imageUrl = typeof req.body.imageUrl === 'string' && req.body.imageUrl.trim() ? req.body.imageUrl.trim() : String(existing.image_url);
  let storagePath = String(existing.storage_path || '');

  if (req.file) {
    deleteLocalUploadIfExists(storagePath);
    const uploaded = toPublicUploadUrl(req.file);
    imageUrl = uploaded.publicUrl;
    storagePath = uploaded.storagePath;
  }

  const title = typeof req.body.title === 'string' && req.body.title.trim() ? req.body.title.trim() : String(existing.title);
  const description = req.body.description !== undefined ? String(req.body.description) : String(existing.description || '');
  const caption = req.body.caption !== undefined ? String(req.body.caption) : String(existing.caption || '');
  const aspectRatio = req.body.aspectRatio ? String(req.body.aspectRatio) : String(existing.aspect_ratio || 'portrait');
  const isFeatured = req.body.isFeatured !== undefined ? parseBool(req.body.isFeatured) : Number(existing.is_featured);
  const isPublished = req.body.isPublished !== undefined ? parseBool(req.body.isPublished) : Number(existing.is_published);
  const sortOrder = req.body.sortOrder !== undefined ? Number(req.body.sortOrder) : Number(existing.sort_order);

  db.prepare(`
    UPDATE portfolio_images
    SET category_id = ?, category_name = ?, title = ?, description = ?, caption = ?,
        image_url = ?, storage_path = ?, aspect_ratio = ?, is_featured = ?,
        is_published = ?, sort_order = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    catRow?.id || null,
    categoryName,
    title,
    description,
    caption,
    imageUrl,
    storagePath,
    aspectRatio,
    isFeatured,
    isPublished,
    sortOrder,
    String(req.params.id)
  );

  const updated = db.prepare('SELECT * FROM portfolio_images WHERE id = ?').get(String(req.params.id));
  res.json({ item: formatBooleans(updated as Record<string, unknown>) });
});

adminRouter.delete('/portfolio/:id', (req, res) => {
  const existing = db
    .prepare('SELECT storage_path FROM portfolio_images WHERE id = ?')
    .get(String(req.params.id)) as { storage_path?: string } | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Portfolio image not found.' });
    return;
  }

  deleteLocalUploadIfExists(existing.storage_path);
  db.prepare('DELETE FROM portfolio_images WHERE id = ?').run(String(req.params.id));
  res.json({ message: 'Photograph removed from portfolio.' });
});

// ============================================================================
// VIDEO / FILMS MANAGEMENT
// ============================================================================
adminRouter.get('/videos', (_req, res) => {
  const items = db
    .prepare('SELECT * FROM videos ORDER BY sort_order ASC, created_at DESC')
    .all()
    .map((r) => formatBooleans(r as Record<string, unknown>));
  res.json({ items });
});

adminRouter.post(
  '/videos',
  uploadMediaMiddleware.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  (req, res) => {
    const files = (req.files as Record<string, Express.Multer.File[]>) || {};
    const videoFile = files.video?.[0];
    const thumbFile = files.thumbnail?.[0];

    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    const category = typeof req.body.category === 'string' ? req.body.category.trim() : '';
    const duration = typeof req.body.duration === 'string' && req.body.duration.trim() ? req.body.duration.trim() : '03:00';
    const externalVideoUrl = typeof req.body.videoUrl === 'string' ? req.body.videoUrl.trim() : '';
    const externalThumbUrl = typeof req.body.thumbnailUrl === 'string' ? req.body.thumbnailUrl.trim() : '';

    if (!title) {
      res.status(400).json({ error: 'Film title is required.' });
      return;
    }

    if (!FILM_CATEGORIES.includes(category as (typeof FILM_CATEGORIES)[number])) {
      res.status(400).json({ error: 'Please select a valid film category.' });
      return;
    }

    if (!videoFile && !externalVideoUrl) {
      res.status(400).json({ error: 'Please upload a video file or enter a video link (YouTube, Vimeo, or MP4 URL).' });
      return;
    }

    let videoUrl = externalVideoUrl;
    let storagePath = '';
    let sourceType: 'upload' | 'external' = 'external';

    if (videoFile) {
      const uploaded = toPublicUploadUrl(videoFile);
      videoUrl = uploaded.publicUrl;
      storagePath = uploaded.storagePath;
      sourceType = 'upload';
    }

    let thumbnailUrl =
      externalThumbUrl ||
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85';
    let thumbnailStoragePath = '';

    if (thumbFile) {
      const uploadedThumb = toPublicUploadUrl(thumbFile);
      thumbnailUrl = uploadedThumb.publicUrl;
      thumbnailStoragePath = uploadedThumb.storagePath;
    }

    const id = crypto.randomUUID();
    const isFeatured = parseBool(req.body.isFeatured, false);
    const isPublished = parseBool(req.body.isPublished, true);
    const sortOrder = Number(req.body.sortOrder) || 0;

    db.prepare(`
      INSERT INTO videos (
        id, title, description, category, source_type, video_url, storage_path,
        thumbnail_url, thumbnail_storage_path, duration, is_featured, is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      title,
      description,
      category,
      sourceType,
      videoUrl,
      storagePath,
      thumbnailUrl,
      thumbnailStoragePath,
      duration,
      isFeatured,
      isPublished,
      sortOrder
    );

    const created = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
    res.status(201).json({ item: formatBooleans(created as Record<string, unknown>) });
  }
);

adminRouter.put(
  '/videos/:id',
  uploadMediaMiddleware.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  (req, res) => {
    const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Film not found.' });
      return;
    }

    const files = (req.files as Record<string, Express.Multer.File[]>) || {};
    const videoFile = files.video?.[0];
    const thumbFile = files.thumbnail?.[0];

    let videoUrl =
      typeof req.body.videoUrl === 'string' && req.body.videoUrl.trim()
        ? req.body.videoUrl.trim()
        : String(existing.video_url);
    let storagePath = String(existing.storage_path || '');
    let sourceType = String(existing.source_type || 'external');

    if (videoFile) {
      deleteLocalUploadIfExists(storagePath);
      const uploaded = toPublicUploadUrl(videoFile);
      videoUrl = uploaded.publicUrl;
      storagePath = uploaded.storagePath;
      sourceType = 'upload';
    } else if (typeof req.body.videoUrl === 'string' && req.body.videoUrl.trim() && req.body.videoUrl.trim() !== existing.video_url) {
      if (storagePath && !req.body.videoUrl.startsWith('/uploads/')) {
        deleteLocalUploadIfExists(storagePath);
        storagePath = '';
        sourceType = 'external';
      }
    }

    let thumbnailUrl =
      typeof req.body.thumbnailUrl === 'string' && req.body.thumbnailUrl.trim()
        ? req.body.thumbnailUrl.trim()
        : String(existing.thumbnail_url);
    let thumbnailStoragePath = String(existing.thumbnail_storage_path || '');

    if (thumbFile) {
      deleteLocalUploadIfExists(thumbnailStoragePath);
      const uploadedThumb = toPublicUploadUrl(thumbFile);
      thumbnailUrl = uploadedThumb.publicUrl;
      thumbnailStoragePath = uploadedThumb.storagePath;
    }

    const title = typeof req.body.title === 'string' && req.body.title.trim() ? req.body.title.trim() : String(existing.title);
    const description = req.body.description !== undefined ? String(req.body.description) : String(existing.description || '');
    const category =
      typeof req.body.category === 'string' && FILM_CATEGORIES.includes(req.body.category as (typeof FILM_CATEGORIES)[number])
        ? req.body.category
        : String(existing.category);
    const duration = req.body.duration ? String(req.body.duration) : String(existing.duration || '03:00');
    const isFeatured = req.body.isFeatured !== undefined ? parseBool(req.body.isFeatured) : Number(existing.is_featured);
    const isPublished = req.body.isPublished !== undefined ? parseBool(req.body.isPublished) : Number(existing.is_published);
    const sortOrder = req.body.sortOrder !== undefined ? Number(req.body.sortOrder) : Number(existing.sort_order);

    db.prepare(`
      UPDATE videos
      SET title = ?, description = ?, category = ?, source_type = ?, video_url = ?,
          storage_path = ?, thumbnail_url = ?, thumbnail_storage_path = ?, duration = ?,
          is_featured = ?, is_published = ?, sort_order = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      title,
      description,
      category,
      sourceType,
      videoUrl,
      storagePath,
      thumbnailUrl,
      thumbnailStoragePath,
      duration,
      isFeatured,
      isPublished,
      sortOrder,
      String(req.params.id)
    );

    const updated = db.prepare('SELECT * FROM videos WHERE id = ?').get(String(req.params.id));
    res.json({ item: formatBooleans(updated as Record<string, unknown>) });
  }
);

adminRouter.delete('/videos/:id', (req, res) => {
  const existing = db
    .prepare('SELECT storage_path, thumbnail_storage_path FROM videos WHERE id = ?')
    .get(String(req.params.id)) as { storage_path?: string; thumbnail_storage_path?: string } | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Film not found.' });
    return;
  }

  deleteLocalUploadIfExists(existing.storage_path);
  deleteLocalUploadIfExists(existing.thumbnail_storage_path);
  db.prepare('DELETE FROM videos WHERE id = ?').run(String(req.params.id));
  res.json({ message: 'Film deleted.' });
});

// ============================================================================
// SERVICES MANAGEMENT
// ============================================================================
adminRouter.get('/services', (_req, res) => {
  const items = db
    .prepare('SELECT * FROM services ORDER BY sort_order ASC, title ASC')
    .all()
    .map((r) => formatBooleans(r as Record<string, unknown>));
  res.json({ items });
});

adminRouter.post('/services', uploadImageMiddleware.single('coverImageFile'), (req, res) => {
  const parsed = serviceSchema.safeParse({
    ...req.body,
    isActive: req.body.isActive !== undefined ? parseBool(req.body.isActive) === 1 : true,
    isFeatured: req.body.isFeatured !== undefined ? parseBool(req.body.isFeatured) === 1 : false,
  });

  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid service details.' });
    return;
  }

  let coverImage = parsed.data.coverImage || '';
  let storagePath = '';
  if (req.file) {
    const uploaded = toPublicUploadUrl(req.file);
    coverImage = uploaded.publicUrl;
    storagePath = uploaded.storagePath;
  }
  if (!coverImage) {
    coverImage = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85';
  }

  const id = crypto.randomUUID();
  const baseSlug = slugify(parsed.data.title) || 'service';
  const slug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;

  db.prepare(`
    INSERT INTO services (
      id, title, slug, description, cover_image, storage_path, starting_price,
      currency, package_details, duration, deliverables, is_active, is_featured, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    parsed.data.title,
    slug,
    parsed.data.description,
    coverImage,
    storagePath,
    parsed.data.startingPrice,
    parsed.data.currency || 'INR',
    parsed.data.packageDetails,
    parsed.data.duration,
    parsed.data.deliverables,
    parsed.data.isActive ? 1 : 0,
    parsed.data.isFeatured ? 1 : 0,
    parsed.data.sortOrder || 0
  );

  const created = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
  res.status(201).json({ item: formatBooleans(created as Record<string, unknown>) });
});

adminRouter.put('/services/:id', uploadImageMiddleware.single('coverImageFile'), (req, res) => {
  const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }

  const payload = {
    title: req.body.title ?? existing.title,
    description: req.body.description ?? existing.description,
    coverImage: req.body.coverImage ?? existing.cover_image,
    startingPrice: req.body.startingPrice ?? existing.starting_price,
    currency: req.body.currency ?? existing.currency,
    packageDetails: req.body.packageDetails ?? existing.package_details,
    duration: req.body.duration ?? existing.duration,
    deliverables: req.body.deliverables ?? existing.deliverables,
    isActive: req.body.isActive !== undefined ? parseBool(req.body.isActive) === 1 : Boolean(existing.is_active),
    isFeatured: req.body.isFeatured !== undefined ? parseBool(req.body.isFeatured) === 1 : Boolean(existing.is_featured),
    sortOrder: req.body.sortOrder !== undefined ? Number(req.body.sortOrder) : Number(existing.sort_order),
  };

  const parsed = serviceSchema.safeParse(payload);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid service details.' });
    return;
  }

  let coverImage = parsed.data.coverImage || String(existing.cover_image);
  let storagePath = String(existing.storage_path || '');
  if (req.file) {
    deleteLocalUploadIfExists(storagePath);
    const uploaded = toPublicUploadUrl(req.file);
    coverImage = uploaded.publicUrl;
    storagePath = uploaded.storagePath;
  }

  db.prepare(`
    UPDATE services
    SET title = ?, description = ?, cover_image = ?, storage_path = ?, starting_price = ?,
        currency = ?, package_details = ?, duration = ?, deliverables = ?,
        is_active = ?, is_featured = ?, sort_order = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    parsed.data.title,
    parsed.data.description,
    coverImage,
    storagePath,
    parsed.data.startingPrice,
    parsed.data.currency || 'INR',
    parsed.data.packageDetails,
    parsed.data.duration,
    parsed.data.deliverables,
    parsed.data.isActive ? 1 : 0,
    parsed.data.isFeatured ? 1 : 0,
    parsed.data.sortOrder,
    String(req.params.id)
  );

  const updated = db.prepare('SELECT * FROM services WHERE id = ?').get(String(req.params.id));
  res.json({ item: formatBooleans(updated as Record<string, unknown>) });
});

adminRouter.delete('/services/:id', (req, res) => {
  const existing = db
    .prepare('SELECT storage_path FROM services WHERE id = ?')
    .get(String(req.params.id)) as { storage_path?: string } | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }

  deleteLocalUploadIfExists(existing.storage_path);
  db.prepare('DELETE FROM services WHERE id = ?').run(String(req.params.id));
  res.json({ message: 'Service deleted.' });
});

// ============================================================================
// BOOKINGS MANAGEMENT
// ============================================================================
adminRouter.get('/bookings', (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const date = typeof req.query.date === 'string' ? req.query.date.trim() : '';

  let sql = 'SELECT * FROM bookings WHERE 1=1';
  const params: string[] = [];

  if (search) {
    sql += ' AND (LOWER(customer_name) LIKE ? OR LOWER(booking_code) LIKE ? OR LOWER(email) LIKE ? OR phone LIKE ?)';
    const pattern = `%${search}%`;
    params.push(pattern, pattern, pattern, pattern);
  }
  if (status && status !== 'All' && BOOKING_STATUSES.includes(status as (typeof BOOKING_STATUSES)[number])) {
    sql += ' AND status = ?';
    params.push(status);
  }
  if (date) {
    sql += ' AND event_date = ?';
    params.push(date);
  }

  sql += ' ORDER BY created_at DESC';
  const items = db.prepare(sql).all(...params);
  res.json({ items });
});

adminRouter.put('/bookings/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM bookings WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }

  const parsed = bookingUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid booking update.' });
    return;
  }

  const d = parsed.data;
  db.prepare(`
    UPDATE bookings
    SET customer_name = ?, email = ?, phone = ?, service_title = ?,
        event_date = ?, event_location = ?, event_type = ?, estimated_budget = ?,
        additional_requirements = ?, status = ?, admin_notes = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.customerName ?? String(existing.customer_name),
    d.email ?? String(existing.email),
    d.phone ?? String(existing.phone),
    d.serviceTitle ?? String(existing.service_title),
    d.eventDate ?? String(existing.event_date),
    d.eventLocation ?? String(existing.event_location),
    d.eventType ?? String(existing.event_type),
    d.estimatedBudget ?? String(existing.estimated_budget),
    d.additionalRequirements ?? String(existing.additional_requirements || ''),
    d.status ?? String(existing.status),
    d.adminNotes ?? String(existing.admin_notes || ''),
    String(req.params.id)
  );

  const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(String(req.params.id));
  res.json({ item: updated });
});

adminRouter.delete('/bookings/:id', (req, res) => {
  const existing = db.prepare('SELECT id FROM bookings WHERE id = ?').get(String(req.params.id));
  if (!existing) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }
  db.prepare('DELETE FROM bookings WHERE id = ?').run(String(req.params.id));
  res.json({ message: 'Booking deleted.' });
});

// ============================================================================
// CONTACT MESSAGES
// ============================================================================
adminRouter.get('/messages', (_req, res) => {
  const items = db
    .prepare('SELECT * FROM contact_messages ORDER BY is_read ASC, created_at DESC')
    .all()
    .map((m) => formatBooleans(m as Record<string, unknown>));
  res.json({ items });
});

adminRouter.patch('/messages/:id/read', (req, res) => {
  const existing = db.prepare('SELECT is_read FROM contact_messages WHERE id = ?').get(String(req.params.id)) as
    | { is_read: number }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  const nextRead = req.body.isRead !== undefined ? parseBool(req.body.isRead) : existing.is_read ? 0 : 1;
  db.prepare('UPDATE contact_messages SET is_read = ? WHERE id = ?').run(nextRead, String(req.params.id));
  const updated = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(String(req.params.id));
  res.json({ item: formatBooleans(updated as Record<string, unknown>) });
});

adminRouter.delete('/messages/:id', (req, res) => {
  const existing = db.prepare('SELECT id FROM contact_messages WHERE id = ?').get(String(req.params.id));
  if (!existing) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(String(req.params.id));
  res.json({ message: 'Contact message deleted.' });
});

// ============================================================================
// TESTIMONIALS MANAGEMENT
// ============================================================================
adminRouter.get('/testimonials', (_req, res) => {
  const items = db
    .prepare('SELECT * FROM testimonials ORDER BY sort_order ASC, created_at DESC')
    .all()
    .map((t) => formatBooleans(t as Record<string, unknown>));
  res.json({ items });
});

adminRouter.post('/testimonials', (req, res) => {
  const parsed = testimonialSchema.safeParse({
    ...req.body,
    isFeatured: req.body.isFeatured !== undefined ? parseBool(req.body.isFeatured) === 1 : true,
    isPublished: req.body.isPublished !== undefined ? parseBool(req.body.isPublished) === 1 : true,
  });

  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid testimonial details.' });
    return;
  }

  const id = crypto.randomUUID();
  const d = parsed.data;
  db.prepare(`
    INSERT INTO testimonials (id, client_name, event_type, location, quote, rating, avatar_url, is_featured, is_published, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, d.clientName, d.eventType, d.location, d.quote, d.rating, d.avatarUrl || '', d.isFeatured ? 1 : 0, d.isPublished ? 1 : 0, d.sortOrder);

  const created = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id);
  res.status(201).json({ item: formatBooleans(created as Record<string, unknown>) });
});

adminRouter.put('/testimonials/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Testimonial not found.' });
    return;
  }

  const parsed = testimonialSchema.safeParse({
    clientName: req.body.clientName ?? existing.client_name,
    eventType: req.body.eventType ?? existing.event_type,
    location: req.body.location ?? existing.location,
    quote: req.body.quote ?? existing.quote,
    rating: req.body.rating ?? existing.rating,
    avatarUrl: req.body.avatarUrl ?? existing.avatar_url,
    isFeatured: req.body.isFeatured !== undefined ? parseBool(req.body.isFeatured) === 1 : Boolean(existing.is_featured),
    isPublished: req.body.isPublished !== undefined ? parseBool(req.body.isPublished) === 1 : Boolean(existing.is_published),
    sortOrder: req.body.sortOrder ?? existing.sort_order,
  });

  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid testimonial details.' });
    return;
  }

  const d = parsed.data;
  db.prepare(`
    UPDATE testimonials
    SET client_name = ?, event_type = ?, location = ?, quote = ?, rating = ?,
        avatar_url = ?, is_featured = ?, is_published = ?, sort_order = ?
    WHERE id = ?
  `).run(
    d.clientName,
    d.eventType,
    d.location,
    d.quote,
    d.rating,
    d.avatarUrl || '',
    d.isFeatured ? 1 : 0,
    d.isPublished ? 1 : 0,
    d.sortOrder,
    String(req.params.id)
  );

  const updated = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(String(req.params.id));
  res.json({ item: formatBooleans(updated as Record<string, unknown>) });
});

adminRouter.delete('/testimonials/:id', (req, res) => {
  const existing = db.prepare('SELECT id FROM testimonials WHERE id = ?').get(String(req.params.id));
  if (!existing) {
    res.status(404).json({ error: 'Testimonial not found.' });
    return;
  }
  db.prepare('DELETE FROM testimonials WHERE id = ?').run(String(req.params.id));
  res.json({ message: 'Testimonial deleted.' });
});

// ============================================================================
// WEBSITE SETTINGS & ABOUT PAGE CONTENT
// ============================================================================
adminRouter.get('/settings', (_req, res) => {
  const settings = db.prepare('SELECT * FROM website_settings WHERE id = ?').get('studio_default');
  res.json({ settings });
});

adminRouter.put(
  '/settings',
  uploadMediaMiddleware.fields([
    { name: 'heroImageFile', maxCount: 1 },
    { name: 'aboutProfileImageFile', maxCount: 1 },
    { name: 'heroVideoFile', maxCount: 1 },
  ]),
  (req, res) => {
    const existing = db.prepare('SELECT * FROM website_settings WHERE id = ?').get('studio_default') as Record<string, string>;
    const files = (req.files as Record<string, Express.Multer.File[]>) || {};

    let heroImageUrl = req.body.hero_image_url ?? existing.hero_image_url;
    let heroVideoUrl = req.body.hero_video_url ?? existing.hero_video_url;
    let aboutProfileImage = req.body.about_profile_image ?? existing.about_profile_image;

    if (files.heroImageFile?.[0]) {
      heroImageUrl = toPublicUploadUrl(files.heroImageFile[0]).publicUrl;
    }
    if (files.aboutProfileImageFile?.[0]) {
      aboutProfileImage = toPublicUploadUrl(files.aboutProfileImageFile[0]).publicUrl;
    }
    if (files.heroVideoFile?.[0]) {
      heroVideoUrl = toPublicUploadUrl(files.heroVideoFile[0]).publicUrl;
    }

    db.prepare(`
      UPDATE website_settings
      SET brand_name = ?, photographer_name = ?, tagline = ?, hero_headline = ?, hero_subtitle = ?,
          hero_image_url = ?, hero_video_url = ?, phone = ?, email = ?, whatsapp_number = ?,
          whatsapp_prefill = ?, business_location = ?, instagram_url = ?, youtube_url = ?,
          facebook_url = ?, pinterest_url = ?, footer_text = ?, about_profile_image = ?,
          about_intro = ?, about_journey = ?, about_vision = ?, about_philosophy = ?,
          about_experience = ?, about_achievements = ?, about_style = ?, updated_at = datetime('now')
      WHERE id = 'studio_default'
    `).run(
      req.body.brand_name ?? existing.brand_name,
      req.body.photographer_name ?? existing.photographer_name,
      req.body.tagline ?? existing.tagline,
      req.body.hero_headline ?? existing.hero_headline,
      req.body.hero_subtitle ?? existing.hero_subtitle,
      heroImageUrl,
      heroVideoUrl,
      req.body.phone ?? existing.phone,
      req.body.email ?? existing.email,
      req.body.whatsapp_number ?? existing.whatsapp_number,
      req.body.whatsapp_prefill ?? existing.whatsapp_prefill,
      req.body.business_location ?? existing.business_location,
      req.body.instagram_url ?? existing.instagram_url,
      req.body.youtube_url ?? existing.youtube_url,
      req.body.facebook_url ?? existing.facebook_url,
      req.body.pinterest_url ?? existing.pinterest_url,
      req.body.footer_text ?? existing.footer_text,
      aboutProfileImage,
      req.body.about_intro ?? existing.about_intro,
      req.body.about_journey ?? existing.about_journey,
      req.body.about_vision ?? existing.about_vision,
      req.body.about_philosophy ?? existing.about_philosophy,
      req.body.about_experience ?? existing.about_experience,
      req.body.about_achievements ?? existing.about_achievements,
      req.body.about_style ?? existing.about_style
    );

    const updated = db.prepare('SELECT * FROM website_settings WHERE id = ?').get('studio_default');
    res.json({ message: 'Website settings updated.', settings: updated });
  }
);
