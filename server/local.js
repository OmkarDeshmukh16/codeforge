const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { MongoMemoryServer } = require('mongodb-memory-server-core');
const mongoose = require('mongoose');

async function main() {
  const envFile = path.join(__dirname, '.env');
  if (!fs.existsSync(envFile)) {
    fs.writeFileSync(envFile, 'ADMIN_PASSWORD=' + randomBytes(24).toString('base64url') + '\n', { flag: 'wx', mode: 0o600 });
    console.log('Generated a local admin password in server/.env');
  }
  require('dotenv').config({ path: envFile });
  if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 16) {
    throw new Error('Set ADMIN_PASSWORD in server/.env (16+ characters).');
  }
  const dbPath = path.join(__dirname, '.mongo');
  fs.mkdirSync(dbPath, { recursive: true });
  const db = await MongoMemoryServer.create({
    binary: { version: '8.0.12' },
    instance: { dbPath, storageEngine: 'wiredTiger', ip: '127.0.0.1' },
  });
  // Local mode never connects to an external MongoDB instance.
  process.env.MONGODB_URI = db.getUri('codeforge');
  const { start } = require('./index');
  const server = await start('127.0.0.1');
  async function shutdown() {
    server.close();
    await mongoose.disconnect();
    await db.stop({ doCleanup: false });
    process.exit(0);
  }
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

main().catch(error => {
  console.error(error.message);
  process.exit(1);
});
