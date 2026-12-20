const { createHash, createHmac, randomBytes, timingSafeEqual } = require('node:crypto');
const mongoose = require('mongoose');
const { rateLimit } = require('express-rate-limit');

const Session = mongoose.model('AdminSession', new mongoose.Schema({
  _id: String,
  expiresAt: { type: Date, expires: 0 },
}));
const ttl = 8 * 60 * 60 * 1000;
const cookie = 'cf_admin';
const hash = value => createHash('sha256').update(value).digest();
const sessionId = token => createHmac('sha256', process.env.ADMIN_PASSWORD).update(token).digest('hex');
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true,
  message: { message: 'Too many login attempts. Try again in 15 minutes.' },
});

function configured(req, res, next) {
  if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 16) {
    return res.status(503).json({ message: 'Configure a server admin password of at least 16 characters.' });
  }
  if (req.method !== 'GET' && req.get('X-CodeForge-Admin') !== '1') {
    return res.status(403).json({ message: 'Missing admin request header.' });
  }
  next();
}

function options() {
  const crossSite = process.env.ADMIN_CROSS_SITE === 'true';
  return {
    httpOnly: true, path: '/api', sameSite: crossSite ? 'none' : 'lax',
    secure: crossSite || process.env.NODE_ENV === 'production',
  };
}

async function login(req, res) {
  const { password } = req.body;
  if (typeof password !== 'string' || !timingSafeEqual(hash(password), hash(process.env.ADMIN_PASSWORD))) {
    return res.status(401).json({ message: 'Incorrect password.' });
  }
  const token = randomBytes(32).toString('hex');
  await Session.create({ _id: sessionId(token), expiresAt: new Date(Date.now() + ttl) });
  res.cookie(cookie, token, { ...options(), maxAge: ttl }).json({ authenticated: true });
}

async function requireAdmin(req, res, next) {
  const token = req.cookies[cookie];
  if (typeof token !== 'string' || !process.env.ADMIN_PASSWORD ||
      !await Session.exists({ _id: sessionId(token), expiresAt: { $gt: new Date() } })) {
    return res.status(401).json({ message: 'Please sign in.' });
  }
  next();
}

async function logout(req, res) {
  await Session.deleteOne({ _id: sessionId(req.cookies[cookie]) });
  res.clearCookie(cookie, options()).sendStatus(204);
}

module.exports = { configured, loginLimit, login, requireAdmin, logout };
