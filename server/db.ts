import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dbPath = path.resolve(process.cwd(), process.env.DATABASE_PATH || './server/data/captures.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const keyBuf = Buffer.from(key, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_profiles (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
      avatar_url TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS portfolio_categories (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS portfolio_images (
      id TEXT PRIMARY KEY,
      category_id TEXT REFERENCES portfolio_categories(id) ON DELETE SET NULL,
      category_name TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      caption TEXT DEFAULT '',
      image_url TEXT NOT NULL,
      storage_path TEXT DEFAULT '',
      aspect_ratio TEXT NOT NULL DEFAULT 'portrait',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS videos (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT NOT NULL CHECK (category IN (
        'Wedding Films',
        'Pre-Wedding Films',
        'Cinematic Highlights',
        'Event Films',
        'Short Video Reels'
      )),
      source_type TEXT NOT NULL CHECK (source_type IN ('upload', 'external')),
      video_url TEXT NOT NULL,
      storage_path TEXT DEFAULT '',
      thumbnail_url TEXT NOT NULL,
      thumbnail_storage_path TEXT DEFAULT '',
      duration TEXT DEFAULT '03:45',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL,
      cover_image TEXT NOT NULL,
      storage_path TEXT DEFAULT '',
      starting_price REAL NOT NULL CHECK (starting_price >= 0),
      currency TEXT NOT NULL DEFAULT 'INR',
      package_details TEXT NOT NULL,
      duration TEXT NOT NULL,
      deliverables TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      booking_code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      service_id TEXT REFERENCES services(id) ON DELETE SET NULL,
      service_title TEXT NOT NULL,
      event_date TEXT NOT NULL,
      event_location TEXT NOT NULL,
      event_type TEXT NOT NULL,
      estimated_budget TEXT NOT NULL,
      additional_requirements TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'New' CHECK (status IN (
        'New', 'Pending', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'
      )),
      admin_notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      subject TEXT DEFAULT 'Studio Enquiry',
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY,
      client_name TEXT NOT NULL,
      event_type TEXT NOT NULL,
      location TEXT DEFAULT '',
      quote TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
      avatar_url TEXT DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 1,
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS website_settings (
      id TEXT PRIMARY KEY,
      brand_name TEXT NOT NULL,
      photographer_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      hero_headline TEXT NOT NULL,
      hero_subtitle TEXT NOT NULL,
      hero_image_url TEXT NOT NULL,
      hero_video_url TEXT DEFAULT '',
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      whatsapp_prefill TEXT NOT NULL,
      business_location TEXT NOT NULL,
      instagram_url TEXT DEFAULT '',
      youtube_url TEXT DEFAULT '',
      facebook_url TEXT DEFAULT '',
      pinterest_url TEXT DEFAULT '',
      footer_text TEXT NOT NULL,
      about_profile_image TEXT NOT NULL,
      about_intro TEXT NOT NULL,
      about_journey TEXT NOT NULL,
      about_vision TEXT NOT NULL,
      about_philosophy TEXT NOT NULL,
      about_experience TEXT NOT NULL,
      about_achievements TEXT NOT NULL,
      about_style TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedDatabase();
}

function seedDatabase(): void {
  const adminCount = db.prepare('SELECT COUNT(*) as count FROM admin_profiles').get() as { count: number };
  if (adminCount.count === 0) {
    const email = (process.env.ADMIN_DEFAULT_EMAIL || 'kommuvamshi4@gmail.com').trim().toLowerCase();
    const password = process.env.ADMIN_DEFAULT_PASSWORD || 'Vamshi@Studio2026';
    db.prepare(`
      INSERT INTO admin_profiles (id, full_name, email, password_hash, role, avatar_url, bio)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      'Vamshi Teja',
      email,
      hashPassword(password),
      'super_admin',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85',
      'Founder & Principal Visual Storyteller at CAPTURES BY VAMSHI.'
    );
  }

  const settingsCount = db.prepare('SELECT COUNT(*) as count FROM website_settings').get() as { count: number };
  if (settingsCount.count === 0) {
    db.prepare(`
      INSERT INTO website_settings (
        id, brand_name, photographer_name, tagline, hero_headline, hero_subtitle,
        hero_image_url, hero_video_url, phone, email, whatsapp_number, whatsapp_prefill,
        business_location, instagram_url, youtube_url, facebook_url, pinterest_url,
        footer_text, about_profile_image, about_intro, about_journey, about_vision,
        about_philosophy, about_experience, about_achievements, about_style
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'studio_default',
      'CAPTURES BY VAMSHI',
      'Vamshi Teja',
      'Every Frame Has a Story.',
      'Every Frame Has a Story.',
      'Preserving emotions. Capturing timeless memories.',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85',
      '',
      '7730868335',
      'kommuvamshi4@gmail.com',
      '917730868335',
      'Hello Vamshi Teja, I would like to enquire about photography & cinematography services with CAPTURES BY VAMSHI.',
      'Jubilee Hills, Hyderabad, Telangana, India — Available Worldwide',
      'https://instagram.com/capturesbyvamshi',
      'https://youtube.com/@capturesbyvamshi',
      'https://facebook.com/capturesbyvamshi',
      'https://pinterest.com/capturesbyvamshi',
      'An independent luxury photography and cinema studio crafting heirloom imagery for discerning couples, artists, and celebrations across India and beyond.',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=85',
      'I am Vamshi Teja, founder and principal visual storyteller behind CAPTURES BY VAMSHI. What began as an obsession with natural light and quiet human gestures has evolved into a bespoke photography and cinematography studio trusted for heirloom celebrations.',
      'Over the past eight years, my lens has travelled from royal palaces in Udaipur and heritage courtyards in Hyderabad to mist-draped coastlines and intimate destination retreats. Each journey deepened my conviction that the finest photographs are never staged — they are felt.',
      'To elevate wedding, portrait, and editorial storytelling into museum-worthy visual art that grows richer in emotional resonance with every passing decade.',
      'Light sculpts the atmosphere, but empathy unlocks the truth of a moment. We move discreetly through every celebration, anticipating unscripted tears, laughter, and stillness before they vanish.',
      '8+ years leading luxury weddings, destination pre-wedding editorials, high-fashion campaigns, and cinema-grade documentaries across 180+ celebrations.',
      'Featured in premier Indian bridal & editorial lookbooks • Sony Alpha Cinema Collective • 180+ bespoke weddings & 60+ cinematic films delivered worldwide.',
      'Moody, painterly, and deeply human — blending timeless editorial framing with warm filmic color grading, rich shadows, and luminous skin tones.'
    );
  }

  const catCount = db.prepare('SELECT COUNT(*) as count FROM portfolio_categories').get() as { count: number };
  const categories = [
    { name: 'Wedding Photography', desc: 'Royal rituals, heirloom portraits, and unscripted vows.' },
    { name: 'Pre-Wedding Photography', desc: 'Editorial romance set against iconic architecture and landscapes.' },
    { name: 'Engagement Photography', desc: 'Intimate celebrations marking the beginning of forever.' },
    { name: 'Candid Photography', desc: 'Unfiltered laughter, quiet tears, and fleeting truth.' },
    { name: 'Traditional Photography', desc: 'Sacred heritage ceremonies captured with reverence and clarity.' },
    { name: 'Portrait Photography', desc: 'Soulful, sculptural character studies in natural and studio light.' },
    { name: 'Fashion Photography', desc: 'High-contrast couture editorials and lookbook narratives.' },
    { name: 'Birthday Photography', desc: 'Milestone soirées preserved with warmth and vibrant elegance.' },
    { name: 'Event Photography', desc: 'Galas, cultural showcases, and luxury private gatherings.' },
    { name: 'Maternity Photography', desc: 'Graceful, luminous portraits celebrating new life.' },
    { name: 'Nature Photography', desc: 'Atmospheric landscapes and poetic stillness from our travels.' },
  ];

  const categoryIdMap = new Map<string, string>();
  if (catCount.count === 0) {
    const insertCat = db.prepare(`
      INSERT INTO portfolio_categories (id, name, slug, description, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, 1)
    `);
    categories.forEach((cat, idx) => {
      const id = crypto.randomUUID();
      categoryIdMap.set(cat.name, id);
      insertCat.run(id, cat.name, slugify(cat.name), cat.desc, idx + 1);
    });
  } else {
    const existingCats = db.prepare('SELECT id, name FROM portfolio_categories').all() as Array<{ id: string; name: string }>;
    existingCats.forEach((c) => categoryIdMap.set(c.name, c.id));
  }

  const imgCount = db.prepare('SELECT COUNT(*) as count FROM portfolio_images').get() as { count: number };
  if (imgCount.count === 0) {
    const samplePhotos = [
      {
        category: 'Wedding Photography',
        title: 'Twilight Vows at Falaknuma',
        caption: 'Ananya & Siddharth — Royal Courtyard Ceremony',
        description: 'Warm candlelight meets heritage marble as the couple exchanges garlands at dusk.',
        url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85',
        aspect: 'landscape',
        featured: 1,
      },
      {
        category: 'Wedding Photography',
        title: 'Bridal Veil Reverie',
        caption: 'Meera in Handwoven Kanjeevaram Gold',
        description: 'Soft window light sculpting intricate zari textures moments before the muhurtham.',
        url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        featured: 1,
      },
      {
        category: 'Pre-Wedding Photography',
        title: 'Golden Hour at Udaipur',
        caption: 'Rohan & Kavya — Lake Pichola Editorial',
        description: 'Architectural arches and champagne sunlight framing an intimate lakeside walk.',
        url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        featured: 1,
      },
      {
        category: 'Pre-Wedding Photography',
        title: 'Monsoon Mist & Silk',
        caption: 'Aarav & Tara — Coorg Highlands',
        description: 'Wind-swept silhouettes amidst emerald hills and drifting fog.',
        url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1400&q=85',
        aspect: 'landscape',
        featured: 0,
      },
      {
        category: 'Engagement Photography',
        title: 'Champagne Toast Under Chandeliers',
        caption: 'Nikhil & Rhea — Ring Exchange Soirée',
        description: 'A quiet glance shared amidst crystal reflections and warm applause.',
        url: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        featured: 1,
      },
      {
        category: 'Engagement Photography',
        title: 'The Promise in Focus',
        caption: 'Heirloom Solitaire & Floral Table',
        description: 'Macro editorial framing celebrating the first chapter of a lifelong union.',
        url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=85',
        aspect: 'square',
        featured: 0,
      },
      {
        category: 'Candid Photography',
        title: 'Unscripted Haldi Joy',
        caption: 'Marigold Petals & Pure Laughter',
        description: 'Caught mid-celebration as family and friends showered golden turmeric and joy.',
        url: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        featured: 1,
      },
      {
        category: 'Candid Photography',
        title: 'Father’s Quiet Blessing',
        caption: 'Bidaai Emotion in Monochrome',
        description: 'A fleeting embrace frozen forever without intrusion.',
        url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1400&q=85',
        aspect: 'landscape',
        featured: 0,
      },
      {
        category: 'Traditional Photography',
        title: 'Sacred Fire & Mangalsutra',
        caption: 'Vedic Mandap Rituals, Hyderabad',
        description: 'Crisp ceremonial documentation honoring generations of sacred custom.',
        url: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        featured: 0,
      },
      {
        category: 'Traditional Photography',
        title: 'Royal Baraat Procession',
        caption: 'Heritage Brass & Evening Lamps',
        description: 'Grand wide-angle storytelling capturing every detail of the traditional welcome.',
        url: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1400&q=85',
        aspect: 'landscape',
        featured: 0,
      },
      {
        category: 'Portrait Photography',
        title: 'Chiaroscuro Study in Ivory',
        caption: 'Studio Portrait — Natural Window Light',
        description: 'Deliberate shadow play and calm presence in timeless monochrome.',
        url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        featured: 1,
      },
      {
        category: 'Portrait Photography',
        title: 'The Architect at Dusk',
        caption: 'Editorial Environmental Portrait',
        description: 'Balanced tungsten ambience meeting tailored minimalism.',
        url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        featured: 0,
      },
      {
        category: 'Fashion Photography',
        title: 'Obsidian Couture Campaign',
        caption: 'Autumn Bridal Lookbook — Studio Series',
        description: 'Sculptural posing, metallic embroidery, and dramatic key lighting.',
        url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        featured: 1,
      },
      {
        category: 'Fashion Photography',
        title: 'Velvet & Champagne',
        caption: 'Evening Editorial — Taj Deccan',
        description: 'High-fashion movement with warm cinematic grain.',
        url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        featured: 0,
      },
      {
        category: 'Birthday Photography',
        title: 'Midnight Garden Soirée',
        caption: 'Aaradhya’s First Milestone Celebration',
        description: 'Fairy lights, candid family warmth, and bespoke table styling.',
        url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=85',
        aspect: 'landscape',
        featured: 0,
      },
      {
        category: 'Event Photography',
        title: 'Sangeet Symphony Under Stars',
        caption: 'Live Performance & Gala Lighting',
        description: 'Capturing energy, choreography, and atmospheric stage design.',
        url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=85',
        aspect: 'landscape',
        featured: 1,
      },
      {
        category: 'Maternity Photography',
        title: 'Grace in Waiting',
        caption: 'Nandini — Golden Hour Silk Series',
        description: 'Serene, poetic maternity portraiture bathed in warm afternoon light.',
        url: 'https://images.unsplash.com/photo-1544126592-807ade215a0b?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        featured: 1,
      },
      {
        category: 'Nature Photography',
        title: 'Silence Above the Clouds',
        caption: 'Himalayan Dawn — Fine Art Print Series',
        description: 'Mist drifting across pine ridges before sunrise.',
        url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=85',
        aspect: 'landscape',
        featured: 0,
      },
    ];

    const insertImg = db.prepare(`
      INSERT INTO portfolio_images (
        id, category_id, category_name, title, description, caption,
        image_url, aspect_ratio, is_featured, is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    samplePhotos.forEach((p, idx) => {
      insertImg.run(
        crypto.randomUUID(),
        categoryIdMap.get(p.category) || null,
        p.category,
        p.title,
        p.description,
        p.caption,
        p.url,
        p.aspect,
        p.featured,
        idx + 1
      );
    });
  }

  const videoCount = db.prepare('SELECT COUNT(*) as count FROM videos').get() as { count: number };
  if (videoCount.count === 0) {
    const sampleFilms = [
      {
        title: 'Ananya & Siddharth — The Royal Promise',
        description: 'A 4K anamorphic wedding film shot across three days of music, sacred rituals, and heartfelt vows in Hyderabad.',
        category: 'Wedding Films',
        sourceType: 'external',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnailUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85',
        duration: '04:52',
        featured: 1,
      },
      {
        title: 'Udaipur Reverie — Rohan & Kavya',
        description: 'Sunset boats, palace colonnades, and whispered promises woven into an atmospheric pre-wedding cinema piece.',
        category: 'Pre-Wedding Films',
        sourceType: 'external',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        thumbnailUrl: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1400&q=85',
        duration: '03:18',
        featured: 1,
      },
      {
        title: 'Echoes of Haldi & Sangeet — Highlight Reel',
        description: 'High-energy choreography, golden marigold showers, and emotional toasts graded in warm filmic tones.',
        category: 'Cinematic Highlights',
        sourceType: 'external',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        thumbnailUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=85',
        duration: '02:45',
        featured: 1,
      },
      {
        title: 'Deccan Couture Gala — Aftermovie',
        description: 'An editorial event film documenting runway silhouettes, backstage craft, and twilight applause.',
        category: 'Event Films',
        sourceType: 'external',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
        thumbnailUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=85',
        duration: '02:10',
        featured: 0,
      },
      {
        title: 'Bridal Veil in Slow Motion — Studio Reel',
        description: 'A poetic 45-second vertical portrait reel crafted for instant sharing and timeless mood.',
        category: 'Short Video Reels',
        sourceType: 'external',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
        thumbnailUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=85',
        duration: '00:48',
        featured: 1,
      },
    ];

    const insertVid = db.prepare(`
      INSERT INTO videos (
        id, title, description, category, source_type, video_url,
        thumbnail_url, duration, is_featured, is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    sampleFilms.forEach((v, idx) => {
      insertVid.run(
        crypto.randomUUID(),
        v.title,
        v.description,
        v.category,
        v.sourceType,
        v.videoUrl,
        v.thumbnailUrl,
        v.duration,
        v.featured,
        idx + 1
      );
    });
  }

  const srvCount = db.prepare('SELECT COUNT(*) as count FROM services').get() as { count: number };
  if (srvCount.count === 0) {
    const services = [
      {
        title: 'Wedding Photography',
        description: 'Complete multi-day luxury wedding documentation blending candid intimacy, fine-art bridal portraiture, and sacred traditional rituals.',
        cover: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
        price: 125000,
        details: 'Lead photographer Vamshi Teja + 2 associate photographers, bespoke color grading, private online heirloom gallery, and luxury handcrafted linen album.',
        duration: '2–3 Full Days',
        deliverables: '600+ Edited High-Res Images, 40-Sheet Fine Art Album, Private Cloud Gallery',
        featured: 1,
      },
      {
        title: 'Pre-Wedding Photography',
        description: 'Destination or architectural editorial sessions designed around your chemistry, wardrobe styling, and golden-hour storytelling.',
        cover: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=85',
        price: 45000,
        details: 'Location scouting, moodboard & styling guidance, dual lighting setups, and signature editorial retouching.',
        duration: 'Full Day (8 Hours)',
        deliverables: '90+ Fine-Art Retouched Portraits, Save-the-Date Visuals, Print-Ready Files',
        featured: 1,
      },
      {
        title: 'Engagement Photography',
        description: 'Sophisticated coverage of your ring ceremony, family portraits, and intimate celebration details.',
        cover: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=1200&q=85',
        price: 38000,
        details: '2 photographers covering candid moments, couple portraits, macro ring details, and family group compositions.',
        duration: '6 Hours',
        deliverables: '250+ Curated High-Res Photographs, Express 48-Hour Preview Set',
        featured: 0,
      },
      {
        title: 'Candid Photography',
        description: 'Unobtrusive, emotionally driven storytelling that captures fleeting glances, laughter, and genuine human connection.',
        cover: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=85',
        price: 55000,
        details: 'Dedicated candid specialist shooting with silent prime lenses to preserve raw emotion without staging.',
        duration: 'Per Event / Day',
        deliverables: '300+ Story-Driven Candid Frames, Custom Warm Film Color Grade',
        featured: 1,
      },
      {
        title: 'Traditional Photography',
        description: 'Timeless, crisp documentation of every ritual, elder blessing, and full-family portrait with balanced studio lighting.',
        cover: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1200&q=85',
        price: 32000,
        details: 'Complete stage, mandap, and guest coverage ensuring no family member or sacred ritual is ever missed.',
        duration: 'Per Event / Day',
        deliverables: '450+ Color-Corrected Full-Resolution Images, Archival USB Drive',
        featured: 0,
      },
      {
        title: 'Portrait Photography',
        description: 'Bespoke individual, executive, artist, or couple portraiture crafted in natural light or sculpted studio ambience.',
        cover: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85',
        price: 18000,
        details: 'Creative direction, 3 wardrobe concepts, tethered preview during the shoot, and skin-faithful magazine retouching.',
        duration: '3 Hours',
        deliverables: '25 Magazine-Grade Retouched Portraits, Web & Print Crops',
        featured: 0,
      },
      {
        title: 'Fashion Photography',
        description: 'High-impact designer lookbooks, bridal couture campaigns, and editorial model portfolios with cinematic lighting.',
        cover: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85',
        price: 42000,
        details: 'Concept art direction, multi-strobe & continuous cinema lighting, tethered live review, and commercial licensing.',
        duration: 'Full Studio / On-Location Day',
        deliverables: '40+ High-End Editorial Retouched Frames, Campaign Aspect Ratios',
        featured: 1,
      },
      {
        title: 'Birthday Photography',
        description: 'Warm, celebratory coverage for milestone birthdays, children’s parties, and intimate private dinners.',
        cover: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=85',
        price: 22000,
        details: 'Candid guest storytelling, cake-cutting highlights, decor details, and joyful family portraits.',
        duration: '4–5 Hours',
        deliverables: '200+ Edited High-Res Photographs, Online Shareable Gallery',
        featured: 0,
      },
      {
        title: 'Event Photography',
        description: 'Refined coverage for corporate galas, cultural performances, luxury brand launches, and private soirées.',
        cover: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=85',
        price: 35000,
        details: 'Multi-camera coverage capturing speakers, stage design, VIP interactions, and brand atmosphere.',
        duration: '6–8 Hours',
        deliverables: '300+ Press & Social Ready Images, Same-Night Press Highlights',
        featured: 0,
      },
      {
        title: 'Cinematic Wedding Films',
        description: 'Narrative-driven 4K wedding cinema with synchronized vows, ambient sound design, licensed score, and theatrical color grading.',
        cover: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=85',
        price: 110000,
        details: 'Dual 4K cinema cameras, gimbal & drone aerials, lapel audio capture for vows, and bespoke film editing.',
        duration: 'Full Wedding Coverage',
        deliverables: '4–6 Min Signature Wedding Film, 60-Sec Instagram Teaser, Full Documentary Edit',
        featured: 1,
      },
    ];

    const insertSrv = db.prepare(`
      INSERT INTO services (
        id, title, slug, description, cover_image, starting_price, currency,
        package_details, duration, deliverables, is_active, is_featured, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, 'INR', ?, ?, ?, 1, ?, ?)
    `);

    services.forEach((s, idx) => {
      insertSrv.run(
        crypto.randomUUID(),
        s.title,
        slugify(s.title),
        s.description,
        s.cover,
        s.price,
        s.details,
        s.duration,
        s.deliverables,
        s.featured,
        idx + 1
      );
    });
  }

  const testCount = db.prepare('SELECT COUNT(*) as count FROM testimonials').get() as { count: number };
  if (testCount.count === 0) {
    const testimonials = [
      {
        name: 'Ananya & Siddharth Reddy',
        event: 'Royal Wedding & Film',
        location: 'Hyderabad',
        quote: 'Vamshi and his team felt less like vendors and more like silent poets in the room. Every frame brought back the exact heartbeat of our vows.',
        rating: 5,
      },
      {
        name: 'Kavya & Rohan Mehta',
        event: 'Pre-Wedding Editorial',
        location: 'Udaipur',
        quote: 'We were camera-shy until the first ten minutes with Vamshi Teja. His calm direction turned our Udaipur shoot into a magazine-worthy memory.',
        rating: 5,
      },
      {
        name: 'Meera Krishnan',
        event: 'Bridal Couture Campaign',
        location: 'Bengaluru',
        quote: 'Unmatched eye for luxury lighting and textile detail. CAPTURES BY VAMSHI elevated our entire seasonal lookbook.',
        rating: 5,
      },
      {
        name: 'Nikhil & Rhea Kapoor',
        event: 'Engagement Soirée',
        location: 'Mumbai',
        quote: 'From the express 48-hour previews to the cinematic highlight reel, the craftsmanship and warmth exceeded every expectation.',
        rating: 5,
      },
    ];

    const insertTest = db.prepare(`
      INSERT INTO testimonials (id, client_name, event_type, location, quote, rating, is_featured, is_published, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, 1, 1, ?)
    `);

    testimonials.forEach((t, idx) => {
      insertTest.run(crypto.randomUUID(), t.name, t.event, t.location, t.quote, t.rating, idx + 1);
    });
  }

  const bookCount = db.prepare('SELECT COUNT(*) as count FROM bookings').get() as { count: number };
  if (bookCount.count === 0) {
    const firstSrv = db.prepare('SELECT id, title FROM services LIMIT 1').get() as { id: string; title: string } | undefined;
    db.prepare(`
      INSERT INTO bookings (
        id, booking_code, customer_name, email, phone, service_id, service_title,
        event_date, event_location, event_type, estimated_budget, additional_requirements, status, admin_notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      'CBV-2026-1042',
      'Divya & Karthik Sharma',
      'divya.sharma@example.com',
      '9849012345',
      firstSrv?.id || null,
      firstSrv?.title || 'Wedding Photography',
      '2027-02-14',
      'Taj Falaknuma Palace, Hyderabad',
      'Destination Wedding',
      '₹2,50,000 – ₹4,00,000',
      'Three-day celebration including Haldi, Sangeet, and Morning Muhurtham with cinema film.',
      'Confirmed',
      'Advance received. Site recce scheduled for January.'
    );
  }

  const msgCount = db.prepare('SELECT COUNT(*) as count FROM contact_messages').get() as { count: number };
  if (msgCount.count === 0) {
    db.prepare(`
      INSERT INTO contact_messages (id, name, email, phone, subject, message, is_read)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `).run(
      crypto.randomUUID(),
      'Aishwarya Nair',
      'aishwarya.nair@example.com',
      '9885511223',
      'Pre-Wedding Editorial Enquiry',
      'Hello Vamshi, we love your Udaipur series and would love to discuss availability for a coastal pre-wedding shoot next month.'
    );
  }
}
