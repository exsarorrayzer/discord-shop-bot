const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir);

const db = new Database(path.join(dbDir, 'shop.db'));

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

  CREATE TABLE IF NOT EXISTS blacklist (user_id TEXT PRIMARY KEY);
  
  CREATE TABLE IF NOT EXISTS giveaways (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    prize TEXT,
    winners INTEGER,
    end_at TEXT,
    participants TEXT DEFAULT '[]'
  );
`);

module.exports = db;
