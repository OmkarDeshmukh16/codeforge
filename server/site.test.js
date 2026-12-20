const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { MongoMemoryServer } = require('mongodb-memory-server-core');
const mongoose = require('mongoose');
const defaults = require('../client/src/data/defaults.json');

test('CodeForge API and MongoDB', async t => {
  const db = await MongoMemoryServer.create({ binary: { version: '8.0.12' } });
  process.env.MONGODB_URI = db.getUri('codeforge_test');
  process.env.ADMIN_PASSWORD = randomBytes(24).toString('hex');
  process.env.EMAIL_HOST = '';
  const { app, connect } = require('./index');
  const { initializeContent, validate } = require('./content');
  const server = app.listen(0, '127.0.0.1');
  t.after(async () => {
    server.close();
    await mongoose.disconnect();
    await db.stop();
  });
  await connect();
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  let cookie = '';
  async function call(path, method = 'GET', body, expected = 200, authenticated = true) {
    const response = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-CodeForge-Admin': '1', Cookie: authenticated ? cookie : '' },
      body: JSON.stringify(body),
    });
    assert.equal(response.status, expected, method + ' ' + path + ' returned ' + response.status);
    if (path === '/admin/login' && response.ok) {
      const header = response.headers.get('set-cookie');
      assert.match(header, /HttpOnly/);
      cookie = header.split(';')[0];
    }
    if (expected !== 204) return response.json();
  }

  await t.test('seeds every section without changing data', async () => {
    const site = await call('/content');
    assert.deepEqual(site.sections, defaults);
    for (const [key, sample] of Object.entries(defaults)) validate(sample, sample, key);
    assert.equal(site.sections.projects.filter(p => p.showOnHome).length, 9);
    assert.equal(site.sections.projects.filter(p => p.showInPortfolio).length, 9);
  });

  await t.test('requires a session for private records and publishing', async () => {
    for (const path of ['/contact','/admin/session','/admin/messages','/admin/reviews','/admin/subscribers']) {
      await call(path, 'GET', undefined, 401);
    }
    await call('/admin/content/team', 'PUT', {}, 401);
    await call('/admin/login', 'POST', { password: 'invalid' }, 401);
    await call('/admin/login', 'POST', { password: process.env.ADMIN_PASSWORD });
    await call('/admin/session');
    const blocked = await fetch(base + '/admin/logout', { method: 'POST', headers: { Cookie: cookie } });
    assert.equal(blocked.status, 403);
  });

  await t.test('saves an edit, rejects stale or invalid edits and preserves it on reinitialization', async () => {
    const { revision } = await call('/content');
    const team = structuredClone(defaults.team);
    team[0].portfolio = 'javascript:invalid';
    await call('/admin/content/team', 'PUT', { revision, value: team }, 400);
    await call('/admin/content/unknown', 'PUT', { revision, value: [] }, 400);
    await call('/admin/content/testimonials', 'PUT', { revision, value: [] }, 400);
    team[0].portfolio = defaults.team[0].portfolio;
    team[0].role = 'Test role';
    await call('/admin/content/team', 'PUT', { revision, value: team });
    await call('/admin/content/team', 'PUT', { revision, value: defaults.team }, 409);
    await initializeContent();
    const { sections } = await call('/content');
    assert.deepEqual(sections, { ...defaults, team });
  });

  await t.test('keeps messages private, stores enquiries without SMTP and deduplicates newsletter emails', async () => {
    const message = { name: 'Example', email: 'visitor@example.com', message: 'Contact test' };
    await call('/contact', 'POST', message, 201, false);
    const inbox = await call('/admin/messages');
    assert.equal(inbox.data[0].message, message.message);
    await call('/admin/messages/' + inbox.data[0]._id, 'PATCH', { read: true });
    await call('/contact', 'GET', undefined, 401, false);
    await call('/newsletter', 'POST', { email: 'invalid' }, 400);
    for (const email of [message.email, message.email.toUpperCase()]) {
      await call('/newsletter', 'POST', { email }, 201, false);
    }
    const list = await call('/admin/subscribers');
    assert.equal(list.count, 1);
    await call('/admin/subscribers/' + list.data[0]._id, 'DELETE', undefined, 204);
    assert.equal((await call('/admin/subscribers')).count, 0);
  });

  await t.test('hides and restores reviews without deletion', async () => {
    const { data } = await call('/reviews', 'POST', { name: 'Test', message: 'Sample', rating: 5 }, 201, false);
    const path = '/admin/reviews/' + data._id;
    await call(path, 'PATCH', { hidden: true }, 401, false);
    await call(path, 'PATCH', { hidden: true });
    assert.equal((await call('/reviews')).data.length, 0);
    assert.equal((await call('/admin/reviews')).count, 1);
    await call(path, 'PATCH', { hidden: false });
    assert.equal((await call('/reviews')).data.length, 1);
    await call('/admin/logout', 'POST', {}, 204);
    await call('/admin/session', 'GET', undefined, 401);
  });
});
