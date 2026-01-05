const Database = require('better-sqlite3');
const db = new Database('ecosystem.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    idx TEXT PRIMARY KEY,
    name TEXT,
    description TEXT,
    stock INTEGER,
    price REAL,
    payment_methods TEXT,
    discount INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS carts (
    user_id TEXT PRIMARY KEY,
    channel_id TEXT,
    items TEXT
  );

  CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,
    invites INTEGER DEFAULT 0,
    total_spent REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS blacklist (
    user_id TEXT PRIMARY KEY,
    reason TEXT,
    date TEXT
  );
`);

module.exports = db;
