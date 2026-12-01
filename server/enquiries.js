import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const fields = ['id', 'name', 'role', 'school', 'email', 'city', 'grades', 'message'];

export function openEnquiries(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      school TEXT NOT NULL,
      email TEXT NOT NULL,
      city TEXT NOT NULL,
      grades TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const insert = db.prepare(`
    INSERT INTO enquiries (id, name, role, school, email, city, grades, message, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO NOTHING
  `);
  const find = db.prepare('SELECT * FROM enquiries WHERE id = ?');

  return {
    save(values) {
      const result = insert.run(...fields.map(field => values[field]), new Date().toISOString());
      if (result.changes === 1) return 'created';
      const prior = find.get(values.id);
      return fields.every(field => prior?.[field] === values[field]) ? 'duplicate' : 'conflict';
    },
    close() {
      db.close();
    }
  };
}
