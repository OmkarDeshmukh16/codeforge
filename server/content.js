const mongoose = require('mongoose');
const defaults = require('../client/src/data/defaults.json');

const Site = mongoose.model('SiteContent', new mongoose.Schema({
  _id: String,
  revision: Number,
  sections: mongoose.Schema.Types.Mixed,
  updatedAt: Date,
}));
const siteId = 'codeforge';
const bundledImages = new Set(defaults.projects.map(project => project.image));
const linkKeys = new Set(['link', 'portfolio', 'linkedin', 'twitter', 'github', 'href', 'mapUrl']);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function check(condition, message) {
  if (!condition) throw Object.assign(new Error(message), { status: 400 });
}

function isWebUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}

// Use the shipped content as a shape template. Only declared fields can be published.
function validate(value, sample, key, path = key) {
  const invalid = 'Check ' + path + '.';
  if (Array.isArray(sample)) {
    check(Array.isArray(value) && value.length <= 250, invalid);
    if (['testimonials', 'words'].includes(key)) check(value.length > 0, 'Keep at least one item in ' + path + '.');
    value.forEach((item, i) => validate(item, sample[0], key, path + '[' + (i + 1) + ']'));
    return;
  }
  if (typeof sample === 'object') {
    check(value && typeof value === 'object' && !Array.isArray(value)
      && Object.keys(value).length === Object.keys(sample).length, invalid);
    for (const [field, example] of Object.entries(sample)) {
      check(Object.hasOwn(value, field), invalid);
      validate(value[field], example, field, path + '.' + field);
    }
    return;
  }
  check(typeof value === typeof sample, invalid);
  if (key === 'rating') check(Number.isInteger(value) && value >= 1 && value <= 5, invalid);
  if (key === 'id') check(Number.isSafeInteger(value) && value > 0, invalid);
  if (typeof value !== 'string') return;
  check(value.length <= 8000, invalid);
  if (['name','title','category','words','q','a','label','role'].includes(key)) check(value.trim(), invalid);
  if (linkKeys.has(key)) check(value === '#' || (key === 'link' && !value) || isWebUrl(value), 'Enter an HTTP or HTTPS URL for ' + path + '.');
  if (key === 'to') check(/^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(value), invalid);
  if (key === 'image') check(bundledImages.has(value) || isWebUrl(value), 'Choose an existing image or provide an image URL.');
  if (key === 'color') check(/^#[a-f\d]{6}$/i.test(value), invalid);
  if (/email/i.test(key) && key !== 'emailLabel') check(emailPattern.test(value), invalid);
  if (key === 'number') check(/^\d{7,15}$/.test(value), invalid);
}

async function initializeContent() {
  await Site.updateOne({ _id: siteId }, {
    $setOnInsert: { revision: 1, sections: defaults, updatedAt: new Date() },
  }, { upsert: true });
}

async function readContent(req, res) {
  const site = await Site.findById(siteId).lean();
  if (!site) return res.status(503).json({ message: 'Content is unavailable.' });
  res.json(site);
}

async function publish(req, res) {
  const { section } = req.params;
  const { revision, value } = req.body;
  check(Object.hasOwn(defaults, section) && Number.isSafeInteger(revision), 'Invalid section or revision.');
  validate(value, defaults[section], section);
  if (section === 'projects') {
    check(new Set(value.map(p => p.id)).size === value.length, 'Project IDs must be unique.');
  }
  const site = await Site.findOneAndUpdate({ _id: siteId, revision }, {
    $set: { ['sections.' + section]: value, updatedAt: new Date() },
    $inc: { revision: 1 },
  }, { new: true }).lean();
  if (!site) return res.status(409).json({ message: 'Another edit was published. Reload before saving again.' });
  res.json(site);
}

module.exports = { initializeContent, readContent, publish, emailPattern, validate };
