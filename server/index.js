const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { rateLimit } = require('express-rate-limit');
const auth = require('./auth');
const content = require('./content');
const contact = require('./routes/contact');
const reviews = require('./routes/reviews');
const Contact = require('./models/Contact');
const Review = require('./models/Review');
const Subscriber = mongoose.model('Subscriber', new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
}));

const app = express();
const run = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const origins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:3000')
  .split(',').map(origin => origin.trim()).filter(origin => origin && origin !== '*');
app.disable('x-powered-by');
app.use(cors({ origin: origins, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '512kb' }));

let connecting;
async function connect() {
  if (!connecting) {
    if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in server/.env.');
    connecting = mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
      .then(content.initializeContent)
      .catch(error => { connecting = null; throw error; });
  }
  return connecting;
}

app.use('/api', run(async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  try {
    await connect();
    if (mongoose.connection.readyState !== 1) throw new Error();
  } catch {
    return res.status(503).json({ message: 'Database unavailable. Check the server configuration.' });
  }
  next();
}));
app.get('/api/health', (req, res) => res.json({ success: true, timestamp: new Date() }));
app.get('/api/content', run(content.readContent));

const formLimit = rateLimit({
  windowMs: 10 * 60 * 1000, limit: 30,
  message: { message: 'Too many submissions. Please try again later.' },
});
app.get('/api/reviews', run(reviews.list));
app.post('/api/reviews', formLimit, run(reviews.submit));
app.post('/api/contact', formLimit, run(contact));
app.post('/api/newsletter', formLimit, run(async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!content.emailPattern.test(email) || email.length > 254) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  res.status(201).json({ success: true });
}));

const admin = express.Router();
app.use('/api/admin', admin);
admin.use(auth.configured);
admin.post('/login', auth.loginLimit, run(auth.login));
admin.use(run(auth.requireAdmin));
admin.get('/session', (req, res) => res.json({ authenticated: true }));
admin.post('/logout', run(auth.logout));
admin.put('/content/:section', run(content.publish));

const list = Model => run(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const [data, count] = await Promise.all([
    Model.find().sort({ createdAt: -1, _id: -1 }).skip((page - 1) * 30).limit(30).lean(),
    Model.countDocuments(),
  ]);
  res.json({ success: true, data, count });
});
const flag = (Model, field) => run(async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id) || typeof req.body[field] !== 'boolean') {
    return res.status(400).json({ message: 'Invalid update.' });
  }
  const record = await Model.findByIdAndUpdate(req.params.id, { [field]: req.body[field] }, { new: true });
  if (!record) return res.status(404).json({ message: 'Record not found.' });
  res.json(record);
});
app.get('/api/contact', run(auth.requireAdmin), list(Contact));
admin.get('/messages', list(Contact));
admin.patch('/messages/:id', flag(Contact, 'read'));
admin.get('/reviews', list(Review));
admin.patch('/reviews/:id', flag(Review, 'hidden'));
admin.get('/subscribers', list(Subscriber));
admin.delete('/subscribers/:id', run(async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.sendStatus(400);
  await Subscriber.deleteOne({ _id: req.params.id });
  res.sendStatus(204);
}));
app.use('/api', (req, res) => res.status(404).json({ message: 'Unknown API route.' }));

const dist = path.join(__dirname, '../client/dist');
app.use(express.static(dist));
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
app.use((err, req, res, _next) => {
  const status = err.status || 500;
  if (status >= 500) console.error('Request failed:', err.name);
  res.status(status).json({ message: status >= 500 ? 'Request failed. Please try again.' : err.message });
});

async function start(host) {
  await connect();
  const port = process.env.PORT || 5000;
  return app.listen(port, host, () => console.log('CodeForge running on http://localhost:' + port));
}
if (require.main === module) start().catch(() => {
  console.error('Cannot start CodeForge. Check MONGODB_URI and MongoDB availability.');
  process.exit(1);
});
module.exports = { app, connect, start };
