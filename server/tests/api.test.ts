import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import type { Server } from 'node:http';

const tempDbPath = path.join(os.tmpdir(), `cbv-test-${Date.now()}.db`);
process.env.DATABASE_PATH = tempDbPath;
process.env.SKIP_SERVER_LISTEN = 'true';
process.env.JWT_SECRET = 'test-jwt-secret-cbv';

const { createApp } = await import('../index.ts');
const { db } = await import('../db.ts');

let server: Server;
let baseUrl = '';
let adminCookie = '';

before(async () => {
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr !== 'string') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  db.close();
  for (const suffix of ['', '-wal', '-shm']) {
    const file = `${tempDbPath}${suffix}`;
    if (fs.existsSync(file)) fs.unlinkSync(file);
  }
});

test('Public bootstrap returns CAPTURES BY VAMSHI settings, 11 categories, 10 services, and films', async () => {
  const res = await fetch(`${baseUrl}/api/public/bootstrap`);
  assert.equal(res.status, 200);
  const data = (await res.json()) as {
    settings: { brand_name: string; photographer_name: string; phone: string; email: string };
    categories: Array<{ name: string }>;
    services: Array<{ id: string; title: string }>;
    featuredFilms: Array<{ id: string }>;
  };
  assert.equal(data.settings.brand_name, 'CAPTURES BY VAMSHI');
  assert.equal(data.settings.photographer_name, 'Vamshi Teja');
  assert.equal(data.settings.phone, '7730868335');
  assert.equal(data.settings.email, 'kommuvamshi4@gmail.com');
  assert.equal(data.categories.length, 11);
  assert.equal(data.services.length, 10);
  assert.ok(data.featuredFilms.length >= 3);
});

test('Protected admin routes reject unauthenticated access with 401', async () => {
  const res = await fetch(`${baseUrl}/api/admin/overview`);
  assert.equal(res.status, 401);
});

test('Public booking validation, creation, and status lookup work end-to-end', async () => {
  const badRes = await fetch(`${baseUrl}/api/public/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerName: 'A', email: 'not-an-email' }),
  });
  assert.equal(badRes.status, 400);

  const srvRes = await fetch(`${baseUrl}/api/public/services`);
  const { items: services } = (await srvRes.json()) as { items: Array<{ id: string; title: string }> };

  const goodRes = await fetch(`${baseUrl}/api/public/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'Riya & Vikram',
      email: 'riya@example.com',
      phone: '9876543210',
      serviceId: services[0].id,
      eventDate: '2027-03-10',
      eventLocation: 'Hyderabad',
      eventType: 'Wedding Celebration',
      estimatedBudget: '₹1,50,000 – ₹3,00,000',
      additionalRequirements: 'Full traditional and candid team.',
    }),
  });
  assert.equal(goodRes.status, 201);
  const created = (await goodRes.json()) as { booking: { booking_code: string; status: string } };
  assert.match(created.booking.booking_code, /^CBV-\d{4}-\d+$/);
  assert.equal(created.booking.status, 'New');

  const statusRes = await fetch(
    `${baseUrl}/api/public/bookings/status?code=${encodeURIComponent(created.booking.booking_code)}&contact=riya@example.com`
  );
  assert.equal(statusRes.status, 200);
  const statusData = (await statusRes.json()) as { booking: { status: string } };
  assert.equal(statusData.booking.status, 'New');
});

test('Public contact form stores enquiry in database', async () => {
  const res = await fetch(`${baseUrl}/api/public/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Sneha Rao',
      email: 'sneha@example.com',
      phone: '9988776655',
      subject: 'Portrait Shoot',
      message: 'Looking for an outdoor fine-art portrait session in Hyderabad.',
    }),
  });
  assert.equal(res.status, 201);
});

test('Admin login and full CRUD operations work and reflect publicly', async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: process.env.ADMIN_DEFAULT_EMAIL || 'kommuvamshi4@gmail.com',
      password: process.env.ADMIN_DEFAULT_PASSWORD || 'Vamshi@Studio2026',
    }),
  });
  assert.equal(loginRes.status, 200);
  const setCookie = loginRes.headers.get('set-cookie');
  assert.ok(setCookie);
  adminCookie = setCookie.split(';')[0];

  // Admin overview
  const overviewRes = await fetch(`${baseUrl}/api/admin/overview`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(overviewRes.status, 200);
  const overview = (await overviewRes.json()) as { stats: { totalBookings: number; unreadMessages: number } };
  assert.ok(overview.stats.totalBookings >= 2);
  assert.ok(overview.stats.unreadMessages >= 2);

  // Create Service & verify it reflects on public /api/public/services, then deactivate & verify hidden
  const fd = new FormData();
  fd.append('title', 'Bespoke Drone Aerials');
  fd.append('description', 'Cinema-grade aerial drone storytelling for destination weddings.');
  fd.append('startingPrice', '28000');
  fd.append('duration', 'Full Day');
  fd.append('packageDetails', 'Licensed DGCA pilot + 4K RAW aerials.');
  fd.append('deliverables', '4K Drone Clips, Highlight Integration');
  fd.append('isActive', 'true');

  const createSrvRes = await fetch(`${baseUrl}/api/admin/services`, {
    method: 'POST',
    headers: { Cookie: adminCookie },
    body: fd,
  });
  assert.equal(createSrvRes.status, 201);
  const { item: createdSrv } = (await createSrvRes.json()) as { item: { id: string; starting_price: number } };
  assert.equal(createdSrv.starting_price, 28000);

  const pubSrvRes = await fetch(`${baseUrl}/api/public/services`);
  const pubSrvData = (await pubSrvRes.json()) as { items: Array<{ id: string }> };
  assert.ok(pubSrvData.items.some((s) => s.id === createdSrv.id));

  // Deactivate service -> must disappear from public endpoint
  const updateSrvRes = await fetch(`${baseUrl}/api/admin/services/${createdSrv.id}`, {
    method: 'PUT',
    headers: { Cookie: adminCookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ isActive: false, startingPrice: 31000 }),
  });
  assert.equal(updateSrvRes.status, 200);

  const pubSrvResAfter = await fetch(`${baseUrl}/api/public/services`);
  const pubSrvAfterData = (await pubSrvResAfter.json()) as { items: Array<{ id: string }> };
  assert.ok(!pubSrvAfterData.items.some((s) => s.id === createdSrv.id));

  // Clean up test service
  const delSrvRes = await fetch(`${baseUrl}/api/admin/services/${createdSrv.id}`, {
    method: 'DELETE',
    headers: { Cookie: adminCookie },
  });
  assert.equal(delSrvRes.status, 200);

  // Portfolio image upload (tiny 1x1 PNG buffer)
  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64'
  );
  const imgFd = new FormData();
  imgFd.append('images', new Blob([pngBytes], { type: 'image/png' }), 'test-frame.png');
  imgFd.append('categoryName', 'Portrait Photography');
  imgFd.append('title', 'Test Studio Frame');
  imgFd.append('isPublished', 'true');

  const uploadRes = await fetch(`${baseUrl}/api/admin/portfolio`, {
    method: 'POST',
    headers: { Cookie: adminCookie },
    body: imgFd,
  });
  assert.equal(uploadRes.status, 201);
  const { items: uploadedItems } = (await uploadRes.json()) as {
    items: Array<{ id: string; image_url: string }>;
  };
  assert.match(uploadedItems[0].image_url, /^\/uploads\/images\//);

  // Delete uploaded image (also removes file)
  const delImgRes = await fetch(`${baseUrl}/api/admin/portfolio/${uploadedItems[0].id}`, {
    method: 'DELETE',
    headers: { Cookie: adminCookie },
  });
  assert.equal(delImgRes.status, 200);
});
