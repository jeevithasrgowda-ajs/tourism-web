import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import https from 'node:https';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import sharp from 'sharp';
import { db } from './db.js';
import { PLACE_CATEGORIES, BUSINESS_CATEGORIES } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const uploadsDir = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(rootDir, 'public', 'images', 'uploads');
try { fs.mkdirSync(uploadsDir, { recursive: true }); } catch {};

function removeUploadedImageIfUnused(imageUrl) {
  if (typeof imageUrl !== 'string') return;
  const trimmed = imageUrl.trim();
  if (!trimmed.startsWith('/images/uploads/')) return;
  const refs = db
    .prepare('SELECT (SELECT COUNT(*) FROM tourist_places WHERE image_url = ?) + (SELECT COUNT(*) FROM businesses WHERE image_url = ?) AS c')
    .get(trimmed, trimmed).c;
  if (refs > 0) return;
  fs.rmSync(path.join(uploadsDir, path.basename(trimmed)), { force: true });
}
const PORT = Number(process.env.PORT) || 5173;
const HOST = process.env.HOST || '127.0.0.1';
const IS_PROD = process.env.NODE_ENV === 'production';
const JWT_SECRET = process.env.JWT_SECRET || 'slbtp-local-demo-secret-change-me';
const COOKIE_SECURE = String(process.env.COOKIE_SECURE).toLowerCase() === 'true';
const USER_COOKIE = 'slbtp_token';
const ADMIN_COOKIE = 'slbtp_admin';

// Express "trust proxy" setting. Accepts false/0, true, a hop count, or IP/subnet text.
const parseTrustProxy = (value) => {
  const raw = String(value ?? '').trim();
  if (!raw || raw === '0' || raw.toLowerCase() === 'false') return false;
  if (raw.toLowerCase() === 'true') return true;
  if (/^\d+$/.test(raw)) return Number(raw);
  return raw;
};
const TRUST_PROXY = parseTrustProxy(process.env.TRUST_PROXY);

// Read TLS material from a file path. Returns null if unset or unreadable.
const readTlsFile = (envName) => {
  const filePath = process.env[envName];
  if (!filePath) return null;
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    console.warn(`[tls] Could not read ${envName} (${filePath}): ${error.message}`);
    return null;
  }
};

if (!process.env.JWT_SECRET && IS_PROD) {
  console.warn('[security] JWT_SECRET is not set. Set it in .env before a public deployment.');
}
if (!COOKIE_SECURE && IS_PROD) {
  console.warn('[security] COOKIE_SECURE is not true. Login cookies will not be marked Secure for HTTPS.');
}

const app = express();
app.disable('x-powered-by');
if (TRUST_PROXY !== false) app.set('trust proxy', TRUST_PROXY);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/images/uploads', express.static(uploadsDir));

// Simple in-memory rate limiter (no Redis). Each instance keeps its own counter map.
function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();
  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = hits.get(ip);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(ip, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ error: message });
    }
    next();
  };
}

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts. Please try again in 15 minutes.',
});
const contactLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many messages sent. Please try again in 15 minutes.',
});
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const clientError = (status, message, fields) => {
  const error = new Error(message);
  error.status = status;
  if (fields) error.fields = fields;
  return error;
};

const text = (value, max = 500) => String(value ?? '').trim().slice(0, max);
const toId = (value) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw clientError(400, 'Invalid ID.');
  return id;
};
const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value);
const isPhone = (value) => /^[+\d][\d\s\-()]{6,20}$/.test(value);
const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};
const mapsSearch = (query) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
const publicUser = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  phone: row.phone,
  created_at: row.created_at,
});
const publicAdmin = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  created_at: row.created_at,
});

const cookieOptions = (maxAge) => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: COOKIE_SECURE,
  path: '/',
  maxAge,
});

const setAuthCookie = (res, name, token) => {
  res.cookie(name, token, cookieOptions(7 * 24 * 60 * 60 * 1000));
};
const clearAuthCookie = (res, name) => {
  res.clearCookie(name, { httpOnly: true, sameSite: 'lax', secure: COOKIE_SECURE, path: '/' });
};
const signUser = (user) =>
  jwt.sign({ id: user.id, role: 'user' }, JWT_SECRET, { expiresIn: '7d' });
const signAdmin = (admin) =>
  jwt.sign({ id: admin.id, role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });

app.use((req, _res, next) => {
  const userToken = req.cookies?.[USER_COOKIE];
  if (userToken) {
    try {
      const payload = jwt.verify(userToken, JWT_SECRET);
      if (payload.role === 'user') {
        const user = db
          .prepare('SELECT id, name, email, phone, created_at FROM users WHERE id = ?')
          .get(payload.id);
        if (user) req.user = user;
      }
    } catch {
      /* invalid or expired token */
    }
  }
  const adminToken = req.cookies?.[ADMIN_COOKIE];
  if (adminToken) {
    try {
      const payload = jwt.verify(adminToken, JWT_SECRET);
      if (payload.role === 'admin') {
        const admin = db
          .prepare('SELECT id, name, email, created_at FROM admins WHERE id = ?')
          .get(payload.id);
        if (admin) req.admin = admin;
      }
    } catch {
      /* invalid or expired token */
    }
  }
  next();
});

const requireUser = (req, _res, next) => {
  if (!req.user) return next(clientError(401, 'Please log in to continue.'));
  next();
};
const requireAdmin = (req, _res, next) => {
  if (!req.admin) return next(clientError(401, 'Admin login is required.'));
  next();
};

/* -------------------------------------------------------------------------- */
/* Shared queries                                                             */
/* -------------------------------------------------------------------------- */

const PLACE_BASE = `
  SELECT p.*, COALESCE(ROUND(AVG(r.rating), 1), 0) AS average_rating,
         COUNT(r.id) AS review_count
  FROM tourist_places p
  LEFT JOIN reviews r ON r.target_type = 'place' AND r.target_id = p.id
`;

const BUSINESS_BASE = `
  SELECT b.*, COALESCE(ROUND(AVG(r.rating), 1), 0) AS average_rating,
         COUNT(r.id) AS review_count
  FROM businesses b
  LEFT JOIN reviews r ON r.target_type = 'business' AND r.target_id = b.id
`;

const placeOrder = {
  featured: 'p.featured DESC, average_rating DESC, review_count DESC, p.id ASC',
  rating: 'average_rating DESC, review_count DESC, p.id ASC',
  reviews: 'review_count DESC, average_rating DESC, p.id ASC',
  name: 'p.name COLLATE NOCASE ASC',
  newest: 'p.created_at DESC, p.id DESC',
};
const businessOrder = {
  featured: 'b.featured DESC, average_rating DESC, review_count DESC, b.id ASC',
  rating: 'average_rating DESC, review_count DESC, b.id ASC',
  reviews: 'review_count DESC, average_rating DESC, b.id ASC',
  name: 'b.name COLLATE NOCASE ASC',
  newest: 'b.created_at DESC, b.id DESC',
};

function listPlaces({ search = '', category = '', sort = 'featured', limit = 0, featured = false } = {}) {
  const where = [];
  const params = [];
  const q = text(search, 80);
  if (q) {
    where.push('(p.name LIKE ? OR p.location LIKE ? OR p.category LIKE ? OR p.description LIKE ? OR p.highlights LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like, like, like);
  }
  if (category && category !== 'All') {
    where.push('p.category = ?');
    params.push(category);
  }
  if (featured) where.push('p.featured = 1');
  let sql = PLACE_BASE;
  if (where.length) sql += ` WHERE ${where.join(' AND ')}`;
  sql += ` GROUP BY p.id ORDER BY ${placeOrder[sort] || placeOrder.featured}`;
  const max = Number(limit) || 0;
  if (max > 0) {
    sql += ' LIMIT ?';
    params.push(Math.min(max, 200));
  }
  return db.prepare(sql).all(...params);
}

function listBusinesses({ search = '', category = '', sort = 'featured', limit = 0, featured = false } = {}) {
  const where = [];
  const params = [];
  const q = text(search, 80);
  if (q) {
    where.push('(b.name LIKE ? OR b.location LIKE ? OR b.address LIKE ? OR b.category LIKE ? OR b.description LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like, like, like);
  }
  if (category && category !== 'All') {
    where.push('b.category = ?');
    params.push(category);
  }
  if (featured) where.push('b.featured = 1');
  let sql = BUSINESS_BASE;
  if (where.length) sql += ` WHERE ${where.join(' AND ')}`;
  sql += ` GROUP BY b.id ORDER BY ${businessOrder[sort] || businessOrder.featured}`;
  const max = Number(limit) || 0;
  if (max > 0) {
    sql += ' LIMIT ?';
    params.push(Math.min(max, 200));
  }
  return db.prepare(sql).all(...params);
}

const getPlaceRow = (id) => db.prepare(`${PLACE_BASE} WHERE p.id = ? GROUP BY p.id`).get(id);
const getBusinessRow = (id) => db.prepare(`${BUSINESS_BASE} WHERE b.id = ? GROUP BY b.id`).get(id);

function getReviews(targetType, targetId) {
  return db
    .prepare(
      `SELECT r.id, r.user_id, r.rating, r.comment, r.created_at, r.updated_at, u.name AS user_name
       FROM reviews r JOIN users u ON u.id = r.user_id
       WHERE r.target_type = ? AND r.target_id = ?
       ORDER BY r.updated_at DESC, r.id DESC`
    )
    .all(targetType, targetId);
}

function reviewSummary(reviews) {
  const count = reviews.length;
  const average = count
    ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / count) * 10) / 10
    : 0;
  const distribution = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((review) => review.rating === stars).length,
  }));
  return { average, count, distribution };
}

function getUserFavourites(userId) {
  const places = db
    .prepare(
      `${PLACE_BASE}
       JOIN favorite_places fp ON fp.place_id = p.id
       WHERE fp.user_id = ?
       GROUP BY p.id
       ORDER BY fp.created_at DESC`
    )
    .all(userId);
  const businesses = db
    .prepare(
      `${BUSINESS_BASE}
       JOIN favorite_businesses fb ON fb.business_id = b.id
       WHERE fb.user_id = ?
       GROUP BY b.id
       ORDER BY fb.created_at DESC`
    )
    .all(userId);
  return { places, businesses };
}

function getUserReviews(userId) {
  return db
    .prepare(
      `SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at, r.target_type, r.target_id,
              CASE WHEN r.target_type = 'place'
                   THEN (SELECT name FROM tourist_places WHERE id = r.target_id)
                   ELSE (SELECT name FROM businesses WHERE id = r.target_id) END AS target_name
       FROM reviews r
       WHERE r.user_id = ?
       ORDER BY r.updated_at DESC, r.id DESC`
    )
    .all(userId);
}

function getAdminReviews() {
  return db
    .prepare(
      `SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at, r.target_type, r.target_id,
              u.name AS user_name, u.email AS user_email,
              CASE WHEN r.target_type = 'place'
                   THEN (SELECT name FROM tourist_places WHERE id = r.target_id)
                   ELSE (SELECT name FROM businesses WHERE id = r.target_id) END AS target_name
       FROM reviews r JOIN users u ON u.id = r.user_id
       ORDER BY r.updated_at DESC, r.id DESC`
    )
    .all();
}

function getFavouriteIds(userId) {
  const placeIds = db
    .prepare('SELECT place_id FROM favorite_places WHERE user_id = ?')
    .all(userId)
    .map((row) => row.place_id);
  const businessIds = db
    .prepare('SELECT business_id FROM favorite_businesses WHERE user_id = ?')
    .all(userId)
    .map((row) => row.business_id);
  return { placeIds, businessIds };
}

/* -------------------------------------------------------------------------- */
/* Validation                                                                 */
/* -------------------------------------------------------------------------- */

function normalizePlace(body = {}) {
  const errors = {};
  const data = {
    name: text(body.name, 120),
    category: text(body.category, 60),
    location: text(body.location, 180),
    description: text(body.description, 2000),
    long_description: text(body.long_description, 6000),
    image_url: text(body.image_url, 500) || '/images/placeholder.svg',
    opening_hours: text(body.opening_hours, 180),
    entry_fee: text(body.entry_fee, 180),
    best_time: text(body.best_time, 180),
    highlights: text(body.highlights, 300),
    map_link: text(body.map_link, 500),
    featured: Boolean(body.featured && body.featured !== 'false' && body.featured !== '0'),
  };

  if (data.name.length < 3) errors.name = 'Name must be at least 3 characters.';
  if (!PLACE_CATEGORIES.includes(data.category)) errors.category = 'Choose a valid category.';
  if (data.location.length < 3) errors.location = 'Location is required.';
  if (data.description.length < 20) errors.description = 'Description must be at least 20 characters.';
  if (!data.opening_hours) errors.opening_hours = 'Opening hours are required.';
  if (!data.entry_fee) errors.entry_fee = 'Entry fee is required (use "Free entry" if there is no fee).';
  if (!(data.image_url.startsWith('/') || isHttpUrl(data.image_url))) {
    errors.image_url = 'Image must be a local path or a full http(s) URL.';
  }
  if (!data.map_link) {
    data.map_link = mapsSearch(`${data.name} ${data.location}`);
  } else if (!isHttpUrl(data.map_link)) {
    errors.map_link = 'Google Maps link must be a full http(s) URL.';
  }
  return { data, errors };
}

function normalizeBusiness(body = {}) {
  const errors = {};
  const data = {
    name: text(body.name, 120),
    category: text(body.category, 60),
    location: text(body.location, 180),
    address: text(body.address, 260),
    description: text(body.description, 2000),
    image_url: text(body.image_url, 500) || '/images/placeholder.svg',
    phone: text(body.phone, 30),
    email: text(body.email, 120),
    opening_hours: text(body.opening_hours, 180),
    map_link: text(body.map_link, 500),
    featured: Boolean(body.featured && body.featured !== 'false' && body.featured !== '0'),
  };

  if (data.name.length < 3) errors.name = 'Name must be at least 3 characters.';
  if (!BUSINESS_CATEGORIES.includes(data.category)) errors.category = 'Choose a valid category.';
  if (data.location.length < 2) errors.location = 'Location is required.';
  if (data.address.length < 5) errors.address = 'Full address is required.';
  if (data.description.length < 20) errors.description = 'Description must be at least 20 characters.';
  if (!isPhone(data.phone)) errors.phone = 'Enter a valid phone number.';
  if (data.email && !isEmail(data.email)) errors.email = 'Enter a valid email address.';
  if (!data.opening_hours) errors.opening_hours = 'Opening hours are required.';
  if (!(data.image_url.startsWith('/') || isHttpUrl(data.image_url))) {
    errors.image_url = 'Image must be a local path or a full http(s) URL.';
  }
  if (!data.map_link) {
    data.map_link = mapsSearch(`${data.name} ${data.address}`);
  } else if (!isHttpUrl(data.map_link)) {
    errors.map_link = 'Google Maps link must be a full http(s) URL.';
  }
  return { data, errors };
}

/* -------------------------------------------------------------------------- */
/* Auth routes                                                                */
/* -------------------------------------------------------------------------- */

app.get('/api/auth/me', (req, res) => {
  res.json({
    user: req.user ? publicUser(req.user) : null,
    admin: req.admin ? publicAdmin(req.admin) : null,
    favouriteIds: req.user ? getFavouriteIds(req.user.id) : { placeIds: [], businessIds: [] },
  });
});

app.post('/api/auth/register', (req, res) => {
  const name = text(req.body?.name, 80);
  const email = text(req.body?.email, 120).toLowerCase();
  const phone = text(req.body?.phone, 30);
  const password = String(req.body?.password ?? '');

  if (name.length < 2) throw clientError(422, 'Please enter your full name.');
  if (!isEmail(email)) throw clientError(422, 'Please enter a valid email address.');
  if (phone && !isPhone(phone)) throw clientError(422, 'Please enter a valid phone number.');
  if (password.length < 8) throw clientError(422, 'Password must be at least 8 characters long.');
  if (password.length > 72) throw clientError(422, 'Password must be 72 characters or fewer.');
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw clientError(422, 'Password must contain at least one letter and one number.');
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) throw clientError(409, 'An account with this email already exists. Please log in.');

  const result = db
    .prepare('INSERT INTO users (name, email, phone, password_hash, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, phone, bcrypt.hashSync(password, 10), new Date().toISOString());
  const user = db
    .prepare('SELECT id, name, email, phone, created_at FROM users WHERE id = ?')
    .get(Number(result.lastInsertRowid));

  setAuthCookie(res, USER_COOKIE, signUser(user));
  res.status(201).json({
    message: `Welcome to the portal, ${user.name}! Your account is ready.`,
    user: publicUser(user),
    favouriteIds: { placeIds: [], businessIds: [] },
  });
});

app.post('/api/auth/login', loginLimiter, (req, res) => {
  const email = text(req.body?.email, 120).toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) throw clientError(422, 'Please enter your email and password.');

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    throw clientError(401, 'Incorrect email or password. Please try again.');
  }

  setAuthCookie(res, USER_COOKIE, signUser(row));
  res.json({
    message: `Welcome back, ${row.name}!`,
    user: publicUser(row),
    favouriteIds: getFavouriteIds(row.id),
  });
});

app.post('/api/auth/logout', (req, res) => {
  clearAuthCookie(res, USER_COOKIE);
  res.json({ message: 'You have been logged out.' });
});

app.post('/api/admin/login', loginLimiter, (req, res) => {
  const email = text(req.body?.email, 120).toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) throw clientError(422, 'Please enter your email and password.');

  const row = db.prepare('SELECT * FROM admins WHERE email = ?').get(email);
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    throw clientError(401, 'Incorrect admin email or password.');
  }

  setAuthCookie(res, ADMIN_COOKIE, signAdmin(row));
  res.json({ message: `Welcome back, ${row.name}.`, admin: publicAdmin(row) });
});

app.post('/api/admin/logout', (req, res) => {
  clearAuthCookie(res, ADMIN_COOKIE);
  res.json({ message: 'Admin session closed.' });
});

/* -------------------------------------------------------------------------- */
/* Password reset (email-based)                                               */
/* -------------------------------------------------------------------------- */

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour
const hashResetToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const getResetMailer = () => {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' }
      : undefined,
  });
};

const appBaseUrl = () => {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, '');
  const protocol = process.env.COOKIE_SECURE === 'true' ? 'https' : 'http';
  const host = process.env.HOST || '127.0.0.1';
  const port = process.env.PORT || 5173;
  return `${protocol}://${host}:${port}`;
};

const sendResetEmail = async (to, resetUrl) => {
  const mailer = getResetMailer();
  const from = process.env.SMTP_FROM || 'no-reply@slbtp.in';
  const subject = 'Reset your SLBTP password';
  const text = `You asked to reset your password. Open this link within 1 hour:\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`;
  if (!mailer) {
    // No SMTP configured: print the link so the flow can be tested locally.
    console.log(`[password-reset] SMTP not configured. Reset link for ${to}: ${resetUrl}`);
    return;
  }
  await mailer.sendMail({ from, to, subject, text });
};

const handleForgotPassword = (accountType) => async (req, res) => {
  const email = text(req.body?.email, 120).toLowerCase();
  if (!email) throw clientError(422, 'Please enter your email address.');
  const row = accountType === 'admin'
    ? db.prepare('SELECT id, email FROM admins WHERE email = ?').get(email)
    : db.prepare('SELECT id, email FROM users WHERE email = ?').get(email);
  if (row) {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashResetToken(token);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS).toISOString();
    db.prepare(
      'INSERT INTO password_reset_tokens (account_type, account_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(accountType, row.id, tokenHash, expiresAt, new Date().toISOString());
    const resetPath = accountType === 'admin' ? '/admin/reset-password' : '/reset-password';
    const resetUrl = `${appBaseUrl()}${resetPath}?token=${token}`;
    await sendResetEmail(row.email, resetUrl);
  }
  res.json({ message: 'If that email is registered, a reset link has been sent.' });
};

const handleResetPassword = (accountType) => async (req, res) => {
  const token = String(req.body?.token || '').trim();
  const password = String(req.body?.password || '');
  if (!token || !password) throw clientError(422, 'Token and new password are required.');
  if (password.length < 8) throw clientError(422, 'Password must be at least 8 characters.');
  const tokenHash = hashResetToken(token);
  const row = db
    .prepare('SELECT id, account_id, expires_at, used FROM password_reset_tokens WHERE token_hash = ? AND account_type = ?')
    .get(tokenHash, accountType);
  if (!row || row.used) throw clientError(400, 'Invalid or expired reset link.');
  if (new Date(row.expires_at).getTime() < Date.now()) throw clientError(400, 'Invalid or expired reset link.');
  const hash = bcrypt.hashSync(password, 10);
  if (accountType === 'admin') {
    db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(hash, row.account_id);
  } else {
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, row.account_id);
  }
  db.prepare('UPDATE password_reset_tokens SET used = 1 WHERE id = ?').run(row.id);
  db.prepare('UPDATE password_reset_tokens SET used = 1 WHERE account_type = ? AND account_id = ? AND id <> ?').run(
    accountType,
    row.account_id,
    row.id
  );
  res.json({ message: 'Password updated. You can now log in.' });
};

app.post('/api/auth/forgot-password', contactLimiter, (req, res, next) => {
  handleForgotPassword('user')(req, res).catch(next);
});
app.post('/api/auth/reset-password', (req, res, next) => {
  handleResetPassword('user')(req, res).catch(next);
});
app.post('/api/admin/forgot-password', contactLimiter, (req, res, next) => {
  handleForgotPassword('admin')(req, res).catch(next);
});
app.post('/api/admin/reset-password', (req, res, next) => {
  handleResetPassword('admin')(req, res).catch(next);
});

/* -------------------------------------------------------------------------- */
/* Public discovery routes                                                    */
/* -------------------------------------------------------------------------- */

app.get('/api/places', (req, res) => {
  const places = listPlaces({
    search: req.query.search,
    category: req.query.category,
    sort: req.query.sort,
    limit: req.query.limit,
    featured: req.query.featured === 'true' || req.query.featured === '1',
  });
  res.json({ places, count: places.length, categories: PLACE_CATEGORIES });
});

app.get('/api/places/:id', (req, res) => {
  const id = toId(req.params.id);
  const place = getPlaceRow(id);
  if (!place) throw clientError(404, 'Tourist place not found.');

  const reviews = getReviews('place', id);
  const summary = reviewSummary(reviews);
  const related = db
    .prepare(
      `${PLACE_BASE} WHERE p.id != ? AND (p.category = ? OR p.featured = 1)
       GROUP BY p.id ORDER BY (p.category = ?) DESC, average_rating DESC LIMIT 3`
    )
    .all(id, place.category, place.category);
  const myReview = req.user ? reviews.find((review) => review.user_id === req.user.id) || null : null;
  const isFavourite = req.user
    ? Boolean(
        db.prepare('SELECT 1 FROM favorite_places WHERE user_id = ? AND place_id = ?').get(req.user.id, id)
      )
    : false;

  res.json({ place, reviews, summary, myReview, isFavourite, related });
});

app.get('/api/businesses', (req, res) => {
  const businesses = listBusinesses({
    search: req.query.search,
    category: req.query.category,
    sort: req.query.sort,
    limit: req.query.limit,
    featured: req.query.featured === 'true' || req.query.featured === '1',
  });
  res.json({ businesses, count: businesses.length, categories: BUSINESS_CATEGORIES });
});

app.get('/api/businesses/:id', (req, res) => {
  const id = toId(req.params.id);
  const business = getBusinessRow(id);
  if (!business) throw clientError(404, 'Business not found.');

  const reviews = getReviews('business', id);
  const summary = reviewSummary(reviews);
  const related = db
    .prepare(
      `${BUSINESS_BASE} WHERE b.id != ? AND (b.category = ? OR b.featured = 1)
       GROUP BY b.id ORDER BY (b.category = ?) DESC, average_rating DESC LIMIT 3`
    )
    .all(id, business.category, business.category);
  const myReview = req.user ? reviews.find((review) => review.user_id === req.user.id) || null : null;
  const isFavourite = req.user
    ? Boolean(
        db
          .prepare('SELECT 1 FROM favorite_businesses WHERE user_id = ? AND business_id = ?')
          .get(req.user.id, id)
      )
    : false;

  res.json({ business, reviews, summary, myReview, isFavourite, related });
});

app.get('/api/search', (req, res) => {
  const q = text(req.query.q, 80);
  if (!q) return res.json({ query: '', places: [], businesses: [], total: 0 });
  const places = listPlaces({ search: q, sort: 'rating', limit: 20 });
  const businesses = listBusinesses({ search: q, sort: 'rating', limit: 20 });
  res.json({ query: q, places, businesses, total: places.length + businesses.length });
});

app.get('/api/testimonials', (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 6, 1), 12);
  const testimonials = db
    .prepare(
      `SELECT r.id, r.rating, r.comment, r.updated_at AS created_at,
              r.target_type, r.target_id, u.name AS user_name,
              CASE WHEN r.target_type = 'place'
                   THEN (SELECT name FROM tourist_places WHERE id = r.target_id)
                   ELSE (SELECT name FROM businesses WHERE id = r.target_id) END AS target_name
       FROM reviews r JOIN users u ON u.id = r.user_id
       WHERE r.rating = 5 AND LENGTH(r.comment) >= 55
       ORDER BY r.updated_at DESC, r.id DESC LIMIT ?`
    )
    .all(limit);
  res.json({ testimonials });
});

/* -------------------------------------------------------------------------- */
/* User favourites and dashboard                                              */
/* -------------------------------------------------------------------------- */

app.get('/api/favourites', requireUser, (req, res) => {
  res.json(getUserFavourites(req.user.id));
});

app.get('/api/dashboard', requireUser, (req, res) => {
  const favourites = getUserFavourites(req.user.id);
  res.json({
    user: publicUser(req.user),
    favourites,
    reviews: getUserReviews(req.user.id),
  });
});

function setFavourite(req, res, kind) {
  const id = toId(req.params.id);
  const userId = req.user.id;
  const isPlace = kind === 'place';
  const table = isPlace ? 'tourist_places' : 'businesses';
  const favTable = isPlace ? 'favorite_places' : 'favorite_businesses';
  const column = isPlace ? 'place_id' : 'business_id';

  const target = db.prepare(`SELECT id FROM ${table} WHERE id = ?`).get(id);
  if (!target) throw clientError(404, isPlace ? 'Tourist place not found.' : 'Business not found.');

  db.prepare(`INSERT OR IGNORE INTO ${favTable} (user_id, ${column}, created_at) VALUES (?, ?, ?)`).run(
    userId,
    id,
    new Date().toISOString()
  );
  res.json({
    saved: true,
    message: isPlace ? 'Place saved to your favourites.' : 'Business saved to your favourites.',
  });
}

function removeFavourite(req, res, kind) {
  const id = toId(req.params.id);
  const userId = req.user.id;
  const isPlace = kind === 'place';
  const favTable = isPlace ? 'favorite_places' : 'favorite_businesses';
  const column = isPlace ? 'place_id' : 'business_id';

  db.prepare(`DELETE FROM ${favTable} WHERE user_id = ? AND ${column} = ?`).run(userId, id);
  res.json({
    saved: false,
    message: isPlace ? 'Removed from favourite places.' : 'Removed from favourite businesses.',
  });
}

app.post('/api/favourites/places/:id', requireUser, (req, res) => setFavourite(req, res, 'place'));
app.delete('/api/favourites/places/:id', requireUser, (req, res) => removeFavourite(req, res, 'place'));
app.post('/api/favourites/businesses/:id', requireUser, (req, res) => setFavourite(req, res, 'business'));
app.delete('/api/favourites/businesses/:id', requireUser, (req, res) => removeFavourite(req, res, 'business'));

/* -------------------------------------------------------------------------- */
/* Reviews                                                                    */
/* -------------------------------------------------------------------------- */

function saveReview(req, res, targetType) {
  const id = toId(req.params.id);
  const table = targetType === 'place' ? 'tourist_places' : 'businesses';
  const target = db.prepare(`SELECT id FROM ${table} WHERE id = ?`).get(id);
  if (!target) throw clientError(404, targetType === 'place' ? 'Tourist place not found.' : 'Business not found.');

  const rating = Number(req.body?.rating);
  const comment = text(req.body?.comment, 1000);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw clientError(422, 'Please choose a star rating from 1 to 5.');
  }
  if (comment.length < 4) throw clientError(422, 'Please write a short review (at least 4 characters).');
  if (comment.length > 1000) throw clientError(422, 'Review must be 1000 characters or fewer.');

  const now = new Date().toISOString();
  const existing = db
    .prepare('SELECT id FROM reviews WHERE user_id = ? AND target_type = ? AND target_id = ?')
    .get(req.user.id, targetType, id);

  if (existing) {
    db.prepare('UPDATE reviews SET rating = ?, comment = ?, updated_at = ? WHERE id = ?').run(
      rating,
      comment,
      now,
      existing.id
    );
    return res.json({
      message: 'Your review has been updated. Thank you for sharing!',
      reviewId: existing.id,
      updated: true,
    });
  }

  const result = db
    .prepare(
      `INSERT INTO reviews (user_id, target_type, target_id, rating, comment, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(req.user.id, targetType, id, rating, comment, now, now);
  res.status(201).json({
    message: 'Thank you! Your review has been published.',
    reviewId: Number(result.lastInsertRowid),
    updated: false,
  });
}

app.post('/api/places/:id/reviews', requireUser, (req, res) => saveReview(req, res, 'place'));
app.post('/api/businesses/:id/reviews', requireUser, (req, res) => saveReview(req, res, 'business'));

/* -------------------------------------------------------------------------- */
/* Contact                                                                    */
/* -------------------------------------------------------------------------- */

app.post('/api/contact', contactLimiter, (req, res) => {
  const name = text(req.body?.name, 80);
  const email = text(req.body?.email, 120).toLowerCase();
  const subject = text(req.body?.subject, 140);
  const message = text(req.body?.message, 2000);

  if (name.length < 2) throw clientError(422, 'Please enter your name.');
  if (!isEmail(email)) throw clientError(422, 'Please enter a valid email address.');
  if (subject.length < 3) throw clientError(422, 'Please enter a subject.');
  if (message.length < 10) throw clientError(422, 'Message must be at least 10 characters.');

  db.prepare('INSERT INTO contact_messages (name, email, subject, message, created_at) VALUES (?, ?, ?, ?, ?)').run(
    name,
    email,
    subject,
    message,
    new Date().toISOString()
  );
  res.status(201).json({
    message: 'Thanks for reaching out! Your message has been received. Our team usually replies within 2 working days.',
  });
});

/* -------------------------------------------------------------------------- */
/* Admin routes                                                               */
/* -------------------------------------------------------------------------- */

app.get('/api/admin/overview', requireAdmin, (req, res) => {
  const count = (sql) => db.prepare(sql).get().count;
  const stats = {
    users: count('SELECT COUNT(*) AS count FROM users'),
    places: count('SELECT COUNT(*) AS count FROM tourist_places'),
    businesses: count('SELECT COUNT(*) AS count FROM businesses'),
    reviews: count('SELECT COUNT(*) AS count FROM reviews'),
    messages: count('SELECT COUNT(*) AS count FROM contact_messages'),
    averageRating: Number(
      db.prepare('SELECT COALESCE(ROUND(AVG(rating), 1), 0) AS average FROM reviews').get().average
    ),
  };
  const recentReviews = db
    .prepare(
      `SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at, r.target_type,
              u.name AS user_name,
              CASE WHEN r.target_type = 'place'
                   THEN (SELECT name FROM tourist_places WHERE id = r.target_id)
                   ELSE (SELECT name FROM businesses WHERE id = r.target_id) END AS target_name
       FROM reviews r JOIN users u ON u.id = r.user_id
       ORDER BY r.updated_at DESC, r.id DESC LIMIT 5`
    )
    .all();
  const recentPlaces = listPlaces({ sort: 'newest', limit: 4 });
  const recentBusinesses = listBusinesses({ sort: 'newest', limit: 4 });
  const placeByCategory = db
    .prepare('SELECT category, COUNT(*) AS count FROM tourist_places GROUP BY category ORDER BY count DESC')
    .all();
  const businessByCategory = db
    .prepare('SELECT category, COUNT(*) AS count FROM businesses GROUP BY category ORDER BY count DESC')
    .all();
  res.json({ stats, recentReviews, recentPlaces, recentBusinesses, placeByCategory, businessByCategory });
});

/* Admin: tourist places */
app.get('/api/admin/places', requireAdmin, (req, res) => {
  res.json({ places: listPlaces({ sort: 'newest' }), categories: PLACE_CATEGORIES });
});

app.post('/api/admin/places', requireAdmin, (req, res) => {
  const { data, errors } = normalizePlace(req.body);
  if (Object.keys(errors).length) throw clientError(422, errors[Object.keys(errors)[0]], errors);
  const result = db
    .prepare(
      `INSERT INTO tourist_places
        (name, category, location, description, long_description, image_url, opening_hours,
         entry_fee, best_time, highlights, map_link, featured, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.name,
      data.category,
      data.location,
      data.description,
      data.long_description,
      data.image_url,
      data.opening_hours,
      data.entry_fee,
      data.best_time,
      data.highlights,
      data.map_link,
      data.featured ? 1 : 0,
      new Date().toISOString()
    );
  res.status(201).json({
    message: 'Tourist destination added successfully.',
    place: getPlaceRow(Number(result.lastInsertRowid)),
  });
});

app.put('/api/admin/places/:id', requireAdmin, (req, res) => {
  const id = toId(req.params.id);
  const existing = db.prepare('SELECT id, image_url FROM tourist_places WHERE id = ?').get(id);
  if (!existing) throw clientError(404, 'Tourist place not found.');
  const { data, errors } = normalizePlace(req.body);
  if (Object.keys(errors).length) throw clientError(422, errors[Object.keys(errors)[0]], errors);
  db.prepare(
    `UPDATE tourist_places SET
       name = ?, category = ?, location = ?, description = ?, long_description = ?, image_url = ?,
       opening_hours = ?, entry_fee = ?, best_time = ?, highlights = ?, map_link = ?, featured = ?
     WHERE id = ?`
  ).run(
    data.name,
    data.category,
    data.location,
    data.description,
    data.long_description,
    data.image_url,
    data.opening_hours,
    data.entry_fee,
    data.best_time,
    data.highlights,
    data.map_link,
    data.featured ? 1 : 0,
    id
  );
  if (existing.image_url && existing.image_url !== data.image_url) {
    removeUploadedImageIfUnused(existing.image_url);
  }
  res.json({ message: 'Tourist destination updated successfully.', place: getPlaceRow(id) });
});

app.delete('/api/admin/places/:id', requireAdmin, (req, res) => {
  const id = toId(req.params.id);
  const existing = db.prepare('SELECT id, image_url FROM tourist_places WHERE id = ?').get(id);
  if (!existing) throw clientError(404, 'Tourist place not found.');
  db.exec('BEGIN');
  try {
    db.prepare("DELETE FROM reviews WHERE target_type = 'place' AND target_id = ?").run(id);
    db.prepare('DELETE FROM favorite_places WHERE place_id = ?').run(id);
    db.prepare('DELETE FROM tourist_places WHERE id = ?').run(id);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  removeUploadedImageIfUnused(existing.image_url);
  res.json({ message: 'Tourist destination deleted successfully.' });
});

/* Admin: businesses */
app.get('/api/admin/businesses', requireAdmin, (req, res) => {
  res.json({ businesses: listBusinesses({ sort: 'newest' }), categories: BUSINESS_CATEGORIES });
});

app.post('/api/admin/businesses', requireAdmin, (req, res) => {
  const { data, errors } = normalizeBusiness(req.body);
  if (Object.keys(errors).length) throw clientError(422, errors[Object.keys(errors)[0]], errors);
  const result = db
    .prepare(
      `INSERT INTO businesses
        (name, category, location, address, description, image_url, phone, email,
         opening_hours, map_link, featured, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.name,
      data.category,
      data.location,
      data.address,
      data.description,
      data.image_url,
      data.phone,
      data.email,
      data.opening_hours,
      data.map_link,
      data.featured ? 1 : 0,
      new Date().toISOString()
    );
  res.status(201).json({
    message: 'Local business added successfully.',
    business: getBusinessRow(Number(result.lastInsertRowid)),
  });
});

app.put('/api/admin/businesses/:id', requireAdmin, (req, res) => {
  const id = toId(req.params.id);
  const existing = db.prepare('SELECT id, image_url FROM businesses WHERE id = ?').get(id);
  if (!existing) throw clientError(404, 'Business not found.');
  const { data, errors } = normalizeBusiness(req.body);
  if (Object.keys(errors).length) throw clientError(422, errors[Object.keys(errors)[0]], errors);
  db.prepare(
    `UPDATE businesses SET
       name = ?, category = ?, location = ?, address = ?, description = ?, image_url = ?, phone = ?,
       email = ?, opening_hours = ?, map_link = ?, featured = ?
     WHERE id = ?`
  ).run(
    data.name,
    data.category,
    data.location,
    data.address,
    data.description,
    data.image_url,
    data.phone,
    data.email,
    data.opening_hours,
    data.map_link,
    data.featured ? 1 : 0,
    id
  );
  if (existing.image_url && existing.image_url !== data.image_url) {
    removeUploadedImageIfUnused(existing.image_url);
  }
  res.json({ message: 'Business information updated successfully.', business: getBusinessRow(id) });
});

app.delete('/api/admin/businesses/:id', requireAdmin, (req, res) => {
  const id = toId(req.params.id);
  const existing = db.prepare('SELECT id, image_url FROM businesses WHERE id = ?').get(id);
  if (!existing) throw clientError(404, 'Business not found.');
  db.exec('BEGIN');
  try {
    db.prepare("DELETE FROM reviews WHERE target_type = 'business' AND target_id = ?").run(id);
    db.prepare('DELETE FROM favorite_businesses WHERE business_id = ?').run(id);
    db.prepare('DELETE FROM businesses WHERE id = ?').run(id);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  removeUploadedImageIfUnused(existing.image_url);
  res.json({ message: 'Business listing deleted successfully.' });
});

/* Admin: users, reviews and messages */
app.get('/api/admin/users', requireAdmin, (req, res) => {
  const users = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.created_at,
              (SELECT COUNT(*) FROM reviews r WHERE r.user_id = u.id) AS review_count,
              (SELECT COUNT(*) FROM favorite_places fp WHERE fp.user_id = u.id) +
              (SELECT COUNT(*) FROM favorite_businesses fb WHERE fb.user_id = u.id) AS favourite_count
       FROM users u ORDER BY u.created_at DESC`
    )
    .all();
  res.json({ users });
});

app.get('/api/admin/reviews', requireAdmin, (req, res) => {
  res.json({ reviews: getAdminReviews() });
});

app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  const id = toId(req.params.id);
  const result = db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
  if (result.changes === 0) throw clientError(404, 'Review not found.');
  res.json({ message: 'Review deleted successfully.' });
});

app.get('/api/admin/messages', requireAdmin, (req, res) => {
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC').all();
  res.json({ messages });
});

app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const id = toId(req.params.id);
  const result = db.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);
  if (result.changes === 0) throw clientError(404, 'Message not found.');
  res.json({ message: 'Message deleted successfully.' });
});

/* Admin: image uploads (stored locally first) */
const ALLOWED_UPLOAD_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_WIDTH = 1600;

app.post('/api/admin/uploads', requireAdmin, express.json({ limit: '10mb' }), async (req, res, next) => {
  try {
    const raw = String(req.body?.data || '').trim();
    const match = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) throw clientError(422, 'Invalid image data. Please choose an image file.');
    const mime = match[1].toLowerCase();
    if (!ALLOWED_UPLOAD_MIMES.has(mime)) throw clientError(422, 'Only JPEG, PNG, WebP and GIF images are allowed.');
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0) throw clientError(422, 'Empty image file.');
    if (buffer.length > MAX_UPLOAD_BYTES) throw clientError(413, 'Image is too large. Maximum size is 5 MB.');

    const name = `${Date.now()}-${crypto.randomUUID()}.webp`;
    const filePath = path.join(uploadsDir, name);
    await sharp(buffer)
      .rotate()
      .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(filePath);
    res.status(201).json({ url: `/images/uploads/${name}`, filename: name });
  } catch (err) {
    next(err);
  }
});

/* Unknown API routes */
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

/* -------------------------------------------------------------------------- */
/* Frontend: Vite in development, built files in production                   */
/* -------------------------------------------------------------------------- */

const serveFrontend = async () => {
  if (IS_PROD) {
    const distDir = path.join(rootDir, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.includes('.')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: rootDir,
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  // Final error handler.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid request data.' });
    }
    if (req.path.startsWith('/api')) {
      const status = err.status || 500;
      if (status >= 500) console.error(err);
      return res.status(status).json({
        error: status >= 500 ? 'Something went wrong on the server. Please try again.' : err.message,
        fields: err.fields,
      });
    }
    console.error(err);
    res.status(500).send('Something went wrong.');
  });

  const tlsCert = readTlsFile('TLS_CERT_PATH');
  const tlsKey = readTlsFile('TLS_KEY_PATH');
  const protocol = tlsCert && tlsKey ? 'https' : 'http';
  const onListen = () => {
    console.log(`\nSmart Local Tourism Business Portal is running at ${protocol}://${HOST}:${PORT}`);
    console.log(`Trust proxy: ${TRUST_PROXY === false ? 'off' : JSON.stringify(TRUST_PROXY)} · Secure cookies: ${COOKIE_SECURE ? 'on' : 'off'} · TLS: ${tlsCert && tlsKey ? 'on' : 'off'}`);
    console.log('Demo user email:  demo@slbtp.in · Demo admin email: admin@slbtp.in');
    console.log('Demo passwords are not printed here.\n');
  };
  if (tlsCert && tlsKey) {
    https.createServer({ key: tlsKey, cert: tlsCert }, app).listen(PORT, HOST, onListen);
  } else {
    app.listen(PORT, HOST, onListen);
  }
};

if (!process.env.TEST_MODE) {
  serveFrontend().catch((error) => {
    console.error('Failed to start the server:', error);
    process.exit(1);
  });
}

export { app };
