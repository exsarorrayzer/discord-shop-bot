const Database = require('better-sqlite3');
const db = new Database('ecosystem.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    idx TEXT PRIMARY KEY,
    name TEXT,
    description TEXT,
    stock INTEGER,
    price REAL,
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
    invited_by TEXT,
    total_spent REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS giveaways (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    prize TEXT,
    winners INTEGER,
    end_at TEXT,
    participants TEXT DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS blacklist (user_id TEXT PRIMARY KEY);
`);

module.exports = db;
