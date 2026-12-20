import { describe, it, expect, vi } from 'vitest';
import crypto from 'node:crypto';
import request from 'supertest';
import { app } from '../server/index.js';
import { db } from '../server/db.js';

const ADMIN_EMAIL = 'admin@slbtp.in';
const ADMIN_PASSWORD = 'Slbtp-8C9qSFYUH4ro';

describe('admin login', () => {
  it('succeeds with correct credentials and sets the admin cookie', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.admin).toBeTruthy();
    const cookies = res.headers['set-cookie'] || [];
    expect(cookies.some((c) => c.startsWith('slbtp_admin='))).toBe(true);
  });

  it('fails with a wrong password', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({ email: ADMIN_EMAIL, password: 'wrong-password' });
    expect(res.status).toBe(401);
  });
});

describe('business delete', () => {
  it('removes the business when an admin deletes it', async () => {
    const agent = request.agent(app);
    await agent.post('/api/admin/login').send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

    const created = await agent.post('/api/admin/businesses').send({
      name: 'Test Business For Delete',
      category: 'Local Shops',
      location: 'Test',
      address: '1 Test Rd, Mysuru, 570001',
      description: 'Created by an automated test.',
      image_url: '/images/placeholder.svg',
      phone: '+91 99999 00099',
      opening_hours: '9 AM - 5 PM',
    });
    expect(created.status).toBe(201);
    const id = created.body.business.id;

    const del = await agent.delete(`/api/admin/businesses/${id}`);
    expect(del.status).toBe(200);

    const get = await request(app).get(`/api/businesses/${id}`);
    expect(get.status).toBe(404);
  });
});

describe('image upload', () => {
  it('accepts a base64 image and returns a WebP url', async () => {
    const agent = request.agent(app);
    await agent.post('/api/admin/login').send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

    const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
    const res = await agent.post('/api/admin/uploads').send({
      data: `data:image/png;base64,${pngBase64}`,
    });
    expect(res.status).toBe(201);
    expect(res.body.url).toMatch(/^\/images\/uploads\/.+\.webp$/);

    const img = await request(app).get(res.body.url);
    expect(img.status).toBe(200);
    expect(img.headers['content-type']).toBe('image/webp');
  });
});

describe('password reset', () => {
  const hashToken = (t) => crypto.createHash('sha256').update(t).digest('hex');

  const captureResetToken = async (path, email) => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const res = await request(app).post(path).send({ email });
    expect(res.status).toBe(200);
    const call = spy.mock.calls.find((c) => String(c[0] || '').includes('Reset link'));
    const url = String(call[0]).match(/https?:\/\/\S+/)[0];
    const token = new URL(url).searchParams.get('token');
    spy.mockRestore();
    return token;
  };

  it('user: requests a reset, sets a new password, logs in, rejects reused token', async () => {
    const token = await captureResetToken('/api/auth/forgot-password', 'demo@slbtp.in');
    expect(token).toBeTruthy();

    const reset = await request(app)
      .post('/api/auth/reset-password')
      .send({ token, password: 'NewPass-12345' });
    expect(reset.status).toBe(200);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo@slbtp.in', password: 'NewPass-12345' });
    expect(login.status).toBe(200);

    const reused = await request(app)
      .post('/api/auth/reset-password')
      .send({ token, password: 'Another-12345' });
    expect(reused.status).toBe(400);
  });

  it('user: rejects an expired token', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const past = new Date(Date.now() - 1000).toISOString();
    db.prepare(
      'INSERT INTO password_reset_tokens (account_type, account_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run('user', 1, hashToken(rawToken), past, new Date().toISOString());
    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: rawToken, password: 'Expired-12345' });
    expect(res.status).toBe(400);
  });

  it('admin: requests a reset, sets a new password, logs in, rejects reused token', async () => {
    const token = await captureResetToken('/api/admin/forgot-password', 'admin@slbtp.in');
    expect(token).toBeTruthy();

    const reset = await request(app)
      .post('/api/admin/reset-password')
      .send({ token, password: 'AdminNew-12345' });
    expect(reset.status).toBe(200);

    const login = await request(app)
      .post('/api/admin/login')
      .send({ email: 'admin@slbtp.in', password: 'AdminNew-12345' });
    expect(login.status).toBe(200);

    const reused = await request(app)
      .post('/api/admin/reset-password')
      .send({ token, password: 'Another-12345' });
    expect(reused.status).toBe(400);
  });

  it('admin: rejects an expired token', async () => {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const past = new Date(Date.now() - 1000).toISOString();
    db.prepare(
      'INSERT INTO password_reset_tokens (account_type, account_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run('admin', 1, hashToken(rawToken), past, new Date().toISOString());
    const res = await request(app)
      .post('/api/admin/reset-password')
      .send({ token: rawToken, password: 'Expired-12345' });
    expect(res.status).toBe(400);
  });

  it('requesting a reset for an unknown email still returns success', async () => {
    const res = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'nobody@example.com' });
    expect(res.status).toBe(200);
  });
});